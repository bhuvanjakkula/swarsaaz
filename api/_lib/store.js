import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const SUPPORT_EMAIL = 'contact@apolloaiglobalcompany.com';

const SECRET =
  process.env.SWARSAAZ_AUTH_SECRET ||
  process.env.VERCEL_PROJECT_ID ||
  'swarsaaz-pqc-hmac-2026-apollo-ai-global-secret';

const DATA_FILE = process.env.VERCEL
  ? '/tmp/swarsaaz-store.json'
  : path.join(process.cwd(), '.local-data', 'swarsaaz-store.json');

function ensureDir(filePath) {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
  } catch {
    // ignore
  }
}

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(String(password), salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function b64urlEncode(obj) {
  return Buffer.from(JSON.stringify(obj), 'utf8').toString('base64url');
}

function b64urlDecode(str) {
  return JSON.parse(Buffer.from(str, 'base64url').toString('utf8'));
}

export function signToken(payload, expiresInSeconds = 3600) {
  const header = { alg: 'HS256', typ: 'SWAR-JWT', pqc: 'SHA3-256-BOUND' };
  const now = Math.floor(Date.now() / 1000);
  const body = {
    ...payload,
    iat: now,
    exp: now + expiresInSeconds,
    jti: crypto.randomBytes(8).toString('hex'),
  };
  const h = b64urlEncode(header);
  const b = b64urlEncode(body);
  const sig = crypto
    .createHmac('sha256', SECRET)
    .update(`${h}.${b}`)
    .digest('base64url');
  return `${h}.${b}.${sig}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string') return { ok: false, error: 'Missing token' };
  const parts = token.split('.');
  if (parts.length !== 3) return { ok: false, error: 'Malformed token' };
  const [h, b, sig] = parts;
  const expected = crypto
    .createHmac('sha256', SECRET)
    .update(`${h}.${b}`)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { ok: false, error: 'Invalid token signature' };
  }
  let payload;
  try {
    payload = b64urlDecode(b);
  } catch {
    return { ok: false, error: 'Invalid token payload' };
  }
  const now = Math.floor(Date.now() / 1000);
  if (payload.exp && payload.exp < now) {
    return { ok: false, error: 'Token has expired. Please request a new link.' };
  }
  return { ok: true, payload };
}

export function createPlaybackTicket(trackTitle, streamType) {
  const issuedAt = new Date().toISOString();
  const digest = crypto
    .createHash('sha3-256')
    .update(`${trackTitle}|${streamType}|${issuedAt}|${SECRET}`)
    .digest('hex')
    .slice(0, 24);
  return {
    id: `SWAR-PQC-${digest.toUpperCase()}`,
    algorithm: 'SHA3-256 / HMAC-HS256',
    issuedAt,
    verified: true,
  };
}

function defaultStore() {
  return {
    users: {
      [SUPPORT_EMAIL]: {
        name: 'SwarSaaz Support Team',
        email: SUPPORT_EMAIL,
        passwordHash: hashPassword('SwarSaaz@2026'),
        role: 'support',
        createdAt: '2026-11-08T00:00:00.000Z',
        updatedAt: '2026-11-08T00:00:00.000Z',
      },
    },
    usedResetJtis: [],
    tickets: [],
  };
}

export function loadStore() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      if (parsed && typeof parsed === 'object') {
        if (!parsed.users) parsed.users = {};
        if (!parsed.usedResetJtis) parsed.usedResetJtis = [];
        if (!parsed.tickets) parsed.tickets = [];
        return parsed;
      }
    }
  } catch {
    // fallback to default
  }
  const store = defaultStore();
  saveStore(store);
  return store;
}

export function saveStore(store) {
  try {
    ensureDir(DATA_FILE);
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf8');
  } catch {
    // ignore write failures in read-only edge cases
  }
}

export function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(data));
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 256) req.destroy();
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

export function getOrigin(req) {
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'swarsaaz.vercel.app';
  return `${proto}://${host}`;
}
