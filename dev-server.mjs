import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import healthHandler from './api/health.js';
import authHandler from './api/auth.js';
import supportHandler from './api/support.js';
import playResolveHandler from './api/play-resolve.js';
import aiDetectiveHandler from './api/ai-detective.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, 'dist');
const PORT = Number(process.env.PORT || 8787);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.md': 'text/markdown; charset=utf-8',
};

const API_ROUTES = {
  '/api/health': healthHandler,
  '/api/auth': authHandler,
  '/api/support': supportHandler,
  '/api/play-resolve': playResolveHandler,
  '/api/ai-detective': aiDetectiveHandler,
};

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
    if (API_ROUTES[url.pathname]) {
      await API_ROUTES[url.pathname](req, res);
      return;
    }

    let relPath = decodeURIComponent(url.pathname);
    if (relPath === '/') relPath = '/index.html';
    const filePath = path.normalize(path.join(DIST_DIR, relPath));
    if (!filePath.startsWith(DIST_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end('Not found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.statusCode = 200;
    res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ ok: false, error: err?.message || 'Internal Server Error' }));
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`SwarSaaz full-stack server listening at http://127.0.0.1:${PORT}`);
});
