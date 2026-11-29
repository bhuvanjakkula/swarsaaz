import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 8791;
const BASE = `http://127.0.0.1:${PORT}`;

async function waitForServer(retries = 25) {
  for (let i = 0; i < retries; i++) {
    try {
      const r = await fetch(`${BASE}/api/health`);
      if (r.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Server did not start in time');
}

async function runTests() {
  // 1. Static asset & syntax audit
  const html = fs.readFileSync(path.join(__dirname, 'dist', 'index.html'), 'utf8');
  const scriptMatches = [...html.matchAll(/<script\s+src="([^"]+)"/g)].map((m) => m[1].split('?')[0]);
  const cssMatches = [...html.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"/g)].map((m) => m[1].split('?')[0]);

  assert(scriptMatches.length >= 25, `Expected >=25 scripts, found ${scriptMatches.length}`);
  assert(cssMatches.length >= 12, `Expected >=12 stylesheets, found ${cssMatches.length}`);
  for (const file of [...scriptMatches, ...cssMatches]) {
    const full = path.join(__dirname, 'dist', file);
    assert(fs.existsSync(full), `Missing static asset referenced in index.html: ${file}`);
  }
  console.log(`✓ Verified all ${scriptMatches.length} JS modules and ${cssMatches.length} CSS stylesheets exist in dist/.`);

  // 2. Start local full-stack server
  const child = spawn(process.execPath, [path.join(__dirname, 'dev-server.mjs')], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: 'pipe',
  });

  try {
    await waitForServer();

    // 2a. Frontend HTML check
    const homeRes = await fetch(`${BASE}/`);
    assert.equal(homeRes.status, 200);
    const homeHtml = await homeRes.text();
    assert(homeHtml.includes('SwarSaaz'), 'Homepage must contain SwarSaaz');
    assert(homeHtml.includes('universal-player.js'), 'Homepage must include universal-player.js');
    assert(homeHtml.includes('swar-platform.js'), 'Homepage must include swar-platform.js');
    console.log('✓ Homepage served cleanly with universal-player and swar-platform modules.');

    // 2b. Health API
    const health = await (await fetch(`${BASE}/api/health`)).json();
    assert.equal(health.ok, true);
    assert.equal(health.supportEmail, 'contact@apolloaiglobalcompany.com');
    console.log('✓ /api/health OK with supportEmail contact@apolloaiglobalcompany.com.');

    // 2c. Full Auth + Forgot Password + Update Password Link + New/Confirm Password Flow
    const testEmail = `listener_${Date.now()}@example.com`;
    const regResp = await fetch(`${BASE}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'register',
        name: 'Aarav Sharma',
        email: testEmail,
        password: 'OldPassword@123',
        confirmPassword: 'OldPassword@123',
      }),
    });
    const regJson = await regResp.json();
    assert.equal(regResp.status, 201, `Register failed: ${JSON.stringify(regJson)}`);
    assert.equal(regJson.ok, true);
    assert(regJson.token, 'Session token expected');

    // Verify /api/auth?action=me
    const meJson = await (
      await fetch(`${BASE}/api/auth?action=me`, { headers: { Authorization: `Bearer ${regJson.token}` } })
    ).json();
    assert.equal(meJson.ok, true);
    assert.equal(meJson.user.email, testEmail);

    // Forgot Password -> must return Update Password Link
    const forgotResp = await fetch(`${BASE}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'forgot-password', email: testEmail }),
    });
    const forgotJson = await forgotResp.json();
    assert.equal(forgotResp.status, 200);
    assert.equal(forgotJson.ok, true);
    assert(forgotJson.resetLink.includes('?reset_token='), 'Update Password Link expected');
    assert(forgotJson.resetToken, 'Reset token expected');

    // Verify reset token
    const verJson = await (
      await fetch(`${BASE}/api/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify-reset-token', token: forgotJson.resetToken }),
      })
    ).json();
    assert.equal(verJson.ok, true);
    assert.equal(verJson.email, testEmail);

    // Reject mismatched confirmPassword
    const mismatchResp = await fetch(`${BASE}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'reset-password',
        token: forgotJson.resetToken,
        newPassword: 'NewPassword@456',
        confirmPassword: 'DifferentPassword@456',
      }),
    });
    assert.equal(mismatchResp.status, 400);

    // Succeed with matching newPassword & confirmPassword
    const resetResp = await fetch(`${BASE}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'reset-password',
        token: forgotJson.resetToken,
        newPassword: 'NewPassword@456',
        confirmPassword: 'NewPassword@456',
      }),
    });
    const resetJson = await resetResp.json();
    assert.equal(resetResp.status, 200);
    assert.equal(resetJson.ok, true);

    // Reject reuse of reset token
    const reuseResp = await fetch(`${BASE}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'reset-password',
        token: forgotJson.resetToken,
        newPassword: 'AnotherPassword@789',
        confirmPassword: 'AnotherPassword@789',
      }),
    });
    assert.equal(reuseResp.status, 400);

    // Old password fails, new password succeeds
    const oldLogin = await fetch(`${BASE}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'login', email: testEmail, password: 'OldPassword@123' }),
    });
    assert.equal(oldLogin.status, 401);

    const newLogin = await fetch(`${BASE}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'login', email: testEmail, password: 'NewPassword@456' }),
    });
    assert.equal(newLogin.status, 200);
    console.log('✓ Auth Register, Session, Forgot Password, Update Password Link, Confirm Password & Re-Login ALL PASSED.');

    // 2d. Customer Support API
    const supGet = await (await fetch(`${BASE}/api/support`)).json();
    assert.equal(supGet.supportEmail, 'contact@apolloaiglobalcompany.com');
    const supPost = await (
      await fetch(`${BASE}/api/support`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Aarav Sharma',
          email: testEmail,
          category: 'Song Playback & Audio Quality',
          subject: 'Testing customer support desk',
          message: 'Please confirm this support ticket reaches contact@apolloaiglobalcompany.com.',
        }),
      })
    ).json();
    assert.equal(supPost.ok, true);
    assert(supPost.ticketId.startsWith('SWAR-'));
    assert.equal(supPost.supportEmail, 'contact@apolloaiglobalcompany.com');
    console.log(`✓ Customer Support API PASSED (${supPost.ticketId} -> ${supPost.supportEmail}).`);

    // 2e. Universal Play Resolver API (always returns playable streamType)
    const playJson = await (
      await fetch(`${BASE}/api/play-resolve?title=${encodeURIComponent('Lag Ja Gale')}&film=${encodeURIComponent('Woh Kaun Thi')}&artist=${encodeURIComponent('Lata Mangeshkar')}&year=1964`)
    ).json();
    assert.equal(playJson.ok, true);
    assert(['audio-preview', 'raga-synth'].includes(playJson.streamType));
    assert(playJson.ticket?.verified === true);
    console.log(`✓ /api/play-resolve PASSED (streamType=${playJson.streamType}, ticket=${playJson.ticket.id}).`);

    // 2f. AI Song Detective API
    const aiJson = await (
      await fetch(`${BASE}/api/ai-detective`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: 'baarish umbrella 1950s kisor' }),
      })
    ).json();
    assert.equal(aiJson.ok, true);
    assert.equal(aiJson.detectedMood, 'rain');
    assert(aiJson.normalizedQuery.includes('rain'));
    assert(aiJson.normalizedQuery.includes('kishore'));
    console.log('✓ /api/ai-detective Indic Phonetic & Raga Analysis PASSED.');

    console.log('\nALL FULL-STACK SWARSAAZ TESTS PASSED!');
  } finally {
    child.kill();
  }
}

runTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
