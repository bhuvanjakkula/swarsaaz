import { SUPPORT_EMAIL, loadStore, sendJson } from './_lib/store.js';

export default function handler(req, res) {
  const store = loadStore();
  return sendJson(res, 200, {
    ok: true,
    service: 'SwarSaaz AI Music Universe API',
    version: '2.0.0',
    platform: 'Vercel Frontend + Serverless Backend',
    supportEmail: SUPPORT_EMAIL,
    features: [
      '100%-in-platform-playback-resolver',
      'auth-register-login-forgot-reset-password',
      'customer-support-ticketing',
      'ai-song-detective-indic-phonetics',
      'raga-intelligence-and-5-band-eq',
      'pqc-sha3-signed-tickets',
    ],
    stats: {
      registeredUsers: Object.keys(store.users || {}).length,
      supportTickets: (store.tickets || []).length,
    },
    timestamp: new Date().toISOString(),
  });
}
