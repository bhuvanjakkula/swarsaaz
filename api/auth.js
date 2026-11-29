import {
  SUPPORT_EMAIL,
  getOrigin,
  hashPassword,
  loadStore,
  readJsonBody,
  saveStore,
  sendJson,
  signToken,
  verifyPassword,
  verifyToken,
} from './_lib/store.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function publicUser(u) {
  return {
    name: u.name,
    email: u.email,
    role: u.role || 'listener',
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
  };
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    return res.end();
  }

  const body = req.method === 'POST' ? await readJsonBody(req) : {};
  const url = new URL(req.url || '/api/auth', getOrigin(req));
  const action = String(body.action || url.searchParams.get('action') || '').trim().toLowerCase();

  const store = loadStore();

  // 1. Check current session
  if (action === 'me' || (req.method === 'GET' && !action)) {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : url.searchParams.get('token');
    const check = verifyToken(token);
    if (!check.ok || check.payload.typ !== 'session') {
      return sendJson(res, 401, { ok: false, error: 'Not signed in' });
    }
    const user = store.users[check.payload.email] || {
      name: check.payload.name || 'SwarSaaz Listener',
      email: check.payload.email,
      role: check.payload.role || 'listener',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return sendJson(res, 200, { ok: true, user: publicUser(user) });
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  // 2. Register new account
  if (action === 'register') {
    const name = String(body.name || '').trim();
    const email = normalizeEmail(body.email);
    const password = String(body.password || '');
    const confirmPassword = String(body.confirmPassword ?? body.password ?? '');

    if (!name || name.length < 2) {
      return sendJson(res, 400, { ok: false, error: 'Please enter your full name (at least 2 characters).' });
    }
    if (!EMAIL_RE.test(email)) {
      return sendJson(res, 400, { ok: false, error: 'Please enter a valid email address.' });
    }
    if (password.length < 8) {
      return sendJson(res, 400, { ok: false, error: 'Password must be at least 8 characters long.' });
    }
    if (password !== confirmPassword) {
      return sendJson(res, 400, { ok: false, error: 'Password and confirmation password do not match.' });
    }
    if (store.users[email]) {
      return sendJson(res, 409, { ok: false, error: 'An account with this email is already registered. Please sign in or use Forgot Password.' });
    }

    const now = new Date().toISOString();
    const user = {
      name,
      email,
      passwordHash: hashPassword(password),
      role: 'listener',
      createdAt: now,
      updatedAt: now,
    };
    store.users[email] = user;
    saveStore(store);

    const token = signToken({ typ: 'session', email: user.email, name: user.name, role: user.role }, 60 * 60 * 24 * 7);
    const credentialProof = signToken({ typ: 'cred_sync', email: user.email, name: user.name, ph: user.passwordHash }, 60 * 60 * 24 * 30);

    return sendJson(res, 201, {
      ok: true,
      message: 'Welcome to SwarSaaz! Your account has been created.',
      token,
      credentialProof,
      user: publicUser(user),
    });
  }

  // 3. Sign In
  if (action === 'login') {
    const email = normalizeEmail(body.email);
    const password = String(body.password || '');
    if (!EMAIL_RE.test(email) || !password) {
      return sendJson(res, 400, { ok: false, error: 'Please enter your registered email and password.' });
    }

    let user = store.users[email];

    // If serverless cold start cleared /tmp, restore seamlessly from signed credentialProof if provided
    if (!user && body.credentialProof) {
      const proof = verifyToken(body.credentialProof);
      if (proof.ok && proof.payload.typ === 'cred_sync' && proof.payload.email === email) {
        user = {
          name: proof.payload.name || 'SwarSaaz Listener',
          email,
          passwordHash: proof.payload.ph,
          role: 'listener',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        store.users[email] = user;
        saveStore(store);
      }
    }

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return sendJson(res, 401, { ok: false, error: 'Invalid email or password. Use Forgot Password if you need to reset it.' });
    }

    const token = signToken({ typ: 'session', email: user.email, name: user.name, role: user.role }, 60 * 60 * 24 * 7);
    const credentialProof = signToken({ typ: 'cred_sync', email: user.email, name: user.name, ph: user.passwordHash }, 60 * 60 * 24 * 30);

    return sendJson(res, 200, {
      ok: true,
      message: `Signed in as ${user.name}.`,
      token,
      credentialProof,
      user: publicUser(user),
    });
  }

  // 4. Forgot Password — verify registered email & issue signed Update Password Link
  if (action === 'forgot-password') {
    const email = normalizeEmail(body.email);
    if (!EMAIL_RE.test(email)) {
      return sendJson(res, 400, { ok: false, error: 'Please enter a valid registered email address.' });
    }

    let user = store.users[email];
    // Restore from signed proof if cold start happened
    if (!user && body.credentialProof) {
      const proof = verifyToken(body.credentialProof);
      if (proof.ok && proof.payload.typ === 'cred_sync' && proof.payload.email === email) {
        user = {
          name: proof.payload.name || 'SwarSaaz Listener',
          email,
          passwordHash: proof.payload.ph,
          role: 'listener',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        store.users[email] = user;
        saveStore(store);
      }
    }

    if (!user) {
      return sendJson(res, 404, {
        ok: false,
        error: 'No registered SwarSaaz account was found for that email. Please create an account first or check the email spelling.',
      });
    }

    const resetToken = signToken(
      {
        typ: 'pwd_reset',
        email: user.email,
        name: user.name,
      },
      60 * 30 // 30 minutes
    );

    const origin = getOrigin(req);
    const resetLink = `${origin}/?reset_token=${encodeURIComponent(resetToken)}`;

    // Optional real email dispatch if RESEND_API_KEY is configured in Vercel env
    let emailDispatched = false;
    if (process.env.RESEND_API_KEY) {
      try {
        const resp = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM || `SwarSaaz Security <${SUPPORT_EMAIL}>`,
            to: [user.email],
            subject: 'SwarSaaz — Update Your Password',
            html: `<p>Hello ${user.name},</p><p>Click the secure link below to update your SwarSaaz password (valid for 30 minutes):</p><p><a href="${resetLink}">${resetLink}</a></p><p>Need help? Contact <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</p>`,
          }),
        });
        emailDispatched = resp.ok;
      } catch {
        emailDispatched = false;
      }
    }

    return sendJson(res, 200, {
      ok: true,
      email: user.email,
      resetToken,
      resetLink,
      expiresInMinutes: 30,
      emailDispatched,
      supportEmail: SUPPORT_EMAIL,
      message: emailDispatched
        ? `An Update Password link has been emailed to ${user.email} and is also ready below.`
        : `Verified registered email (${user.email}). Your secure Update Password link is ready below (valid for 30 minutes).`,
    });
  }

  // 5. Verify Update Password Link Token
  if (action === 'verify-reset-token') {
    const token = String(body.token || '').trim();
    const check = verifyToken(token);
    if (!check.ok || check.payload.typ !== 'pwd_reset') {
      return sendJson(res, 400, { ok: false, error: check.error || 'Invalid or expired password reset link.' });
    }
    if (store.usedResetJtis.includes(check.payload.jti)) {
      return sendJson(res, 400, { ok: false, error: 'This password reset link has already been used. Please request a new one.' });
    }
    return sendJson(res, 200, {
      ok: true,
      email: check.payload.email,
      name: check.payload.name,
      expiresAt: new Date(check.payload.exp * 1000).toISOString(),
    });
  }

  // 6. Reset / Update Password (New Password + Confirmation Password)
  if (action === 'reset-password') {
    const token = String(body.token || '').trim();
    const newPassword = String(body.newPassword || '');
    const confirmPassword = String(body.confirmPassword || '');

    const check = verifyToken(token);
    if (!check.ok || check.payload.typ !== 'pwd_reset') {
      return sendJson(res, 400, { ok: false, error: check.error || 'Invalid or expired update password link.' });
    }
    if (store.usedResetJtis.includes(check.payload.jti)) {
      return sendJson(res, 400, { ok: false, error: 'This update password link has already been used. Please request a new link.' });
    }
    if (newPassword.length < 8) {
      return sendJson(res, 400, { ok: false, error: 'New password must be at least 8 characters long.' });
    }
    if (newPassword !== confirmPassword) {
      return sendJson(res, 400, { ok: false, error: 'New password and confirmation password do not match.' });
    }

    const email = check.payload.email;
    const now = new Date().toISOString();
    const existing = store.users[email];
    const updatedHash = hashPassword(newPassword);

    store.users[email] = {
      name: existing?.name || check.payload.name || 'SwarSaaz Listener',
      email,
      passwordHash: updatedHash,
      role: existing?.role || 'listener',
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    store.usedResetJtis.push(check.payload.jti);
    if (store.usedResetJtis.length > 500) store.usedResetJtis = store.usedResetJtis.slice(-500);
    saveStore(store);

    const credentialProof = signToken(
      { typ: 'cred_sync', email, name: store.users[email].name, ph: updatedHash },
      60 * 60 * 24 * 30
    );

    return sendJson(res, 200, {
      ok: true,
      email,
      credentialProof,
      message: 'Your password has been updated successfully! You can now sign in with your new password.',
    });
  }

  return sendJson(res, 400, { ok: false, error: `Unknown auth action: ${action}` });
}
