import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'crypto';

// -----------------------------------------------------------------------------
// 1. CSRF Origin / Host Validation Tests
// -----------------------------------------------------------------------------
function verifySameOrigin(headers) {
  const origin = headers['origin'];
  const host = headers['host'] || headers['x-forwarded-host'];
  if (!host) return false;

  const normalize = (h) => h.toLowerCase().trim();
  const currentHost = normalize(host);

  if (origin) {
    try {
      const originUrl = new URL(origin);
      if (normalize(originUrl.host) === currentHost) return true;
      if (normalize(originUrl.hostname) === currentHost.split(':')[0]) return true;
      return false;
    } catch {
      return false;
    }
  }

  const referer = headers['referer'];
  if (referer) {
    try {
      const refererUrl = new URL(referer);
      if (normalize(refererUrl.host) === currentHost) return true;
      if (normalize(refererUrl.hostname) === currentHost.split(':')[0]) return true;
      return false;
    } catch {
      return false;
    }
  }

  return false;
}

test('CSRF Origin check: accepts valid matching origin and rejects cross-site origin', () => {
  // Matching origin (production)
  assert.equal(
    verifySameOrigin({ origin: 'https://kryptic.studio', host: 'kryptic.studio' }),
    true
  );

  // Matching origin (local dev with port)
  assert.equal(
    verifySameOrigin({ origin: 'http://127.0.0.1:8080', host: '127.0.0.1:8080' }),
    true
  );

  // Cross-site attack (evil.com attacking kryptic.studio)
  assert.equal(
    verifySameOrigin({ origin: 'https://evil.com', host: 'kryptic.studio' }),
    false
  );

  // Subdomain mismatch
  assert.equal(
    verifySameOrigin({ origin: 'https://attacker.kryptic.studio', host: 'kryptic.studio' }),
    false
  );

  // Missing BOTH Origin and Referer must strictly reject
  assert.equal(
    verifySameOrigin({ host: 'kryptic.studio' }),
    false,
    'Requests missing both Origin and Referer must be rejected'
  );
  assert.equal(
    verifySameOrigin({}),
    false,
    'Requests with no headers must be rejected'
  );
});

// -----------------------------------------------------------------------------
// 2. Session Invalidation via Secret Rotation Tests
// -----------------------------------------------------------------------------
test('Admin session invalidation: rotating ADMIN_SESSION_SECRET instantly invalidates all active tokens', () => {
  function signToken(email, timestamp, secret) {
    const payload = `${email}:${timestamp}`;
    const hmac = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    return Buffer.from(`${payload}:${hmac}`).toString('base64');
  }

  function verifyToken(token, secret) {
    try {
      const decoded = Buffer.from(token, 'base64').toString('utf8');
      const parts = decoded.split(':');
      if (parts.length !== 3) return false;
      const [email, timestampStr, signature] = parts;
      const payload = `${email}:${timestampStr}`;
      const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
      return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig));
    } catch {
      return false;
    }
  }

  const initialSecret = 'secret-key-version-1';
  const email = 'admin@kryptic.studio';
  const timestamp = Date.now();
  const token = signToken(email, timestamp, initialSecret);

  // Valid before rotation
  assert.equal(verifyToken(token, initialSecret), true);

  // Invalidate all sessions by rotating secret
  const rotatedSecret = 'secret-key-version-2';
  assert.equal(verifyToken(token, rotatedSecret), false, 'Token signed with old secret must be rejected');
});
