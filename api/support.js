import crypto from 'node:crypto';
import { SUPPORT_EMAIL, loadStore, readJsonBody, saveStore, sendJson } from './_lib/store.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    return res.end();
  }

  const store = loadStore();

  if (req.method === 'GET') {
    return sendJson(res, 200, {
      ok: true,
      supportEmail: SUPPORT_EMAIL,
      company: 'Apollo AI Global Company',
      sla: 'Within 24 business hours',
      categories: [
        'Song Playback & Audio Quality',
        'Missing Song or Film Request',
        'Account & Password Recovery',
        'Artist / Copyright Attribution',
        'Technical Issue / Bug Report',
        'General Feedback & Partnership',
      ],
      totalTicketsLogged: (store.tickets || []).length,
    });
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  const body = await readJsonBody(req);
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const category = String(body.category || 'General Support').trim();
  const subject = String(body.subject || '').trim();
  const message = String(body.message || '').trim();

  if (!name || name.length < 2) {
    return sendJson(res, 400, { ok: false, error: 'Please enter your name.' });
  }
  if (!EMAIL_RE.test(email)) {
    return sendJson(res, 400, { ok: false, error: 'Please enter a valid email address so we can reply.' });
  }
  if (!subject || subject.length < 3) {
    return sendJson(res, 400, { ok: false, error: 'Please provide a brief subject.' });
  }
  if (!message || message.length < 10) {
    return sendJson(res, 400, { ok: false, error: 'Please describe your request (at least 10 characters).' });
  }

  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const code = crypto.randomBytes(2).toString('hex').toUpperCase();
  const ticketId = `SWAR-${datePart}-${code}`;

  const ticket = {
    ticketId,
    name,
    email,
    category,
    subject,
    message,
    routedTo: SUPPORT_EMAIL,
    status: 'received',
    createdAt: new Date().toISOString(),
  };

  store.tickets.push(ticket);
  if (store.tickets.length > 500) store.tickets = store.tickets.slice(-500);
  saveStore(store);

  return sendJson(res, 201, {
    ok: true,
    ticketId,
    supportEmail: SUPPORT_EMAIL,
    status: 'received',
    message: `Support ticket ${ticketId} has been logged and routed to ${SUPPORT_EMAIL}. Our team responds within 24 hours.`,
    mailtoUrl: `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`[${ticketId}] ${subject}`)}&body=${encodeURIComponent(`Ticket ID: ${ticketId}\nName: ${name}\nEmail: ${email}\nCategory: ${category}\n\n${message}`)}`,
  });
}
