import test from 'node:test';
import assert from 'node:assert/strict';

// Helper implementing the in-memory sliding window algorithm used in lib/security/rateLimit.ts
function createLimiter() {
  const store = new Map();

  function check(key, limit, windowSeconds, now = Date.now()) {
    const windowMs = windowSeconds * 1000;
    const record = store.get(key) || { timestamps: [] };
    const cutoff = now - windowMs;
    const active = record.timestamps.filter((t) => t > cutoff);

    if (active.length >= limit) {
      const oldest = active[0];
      const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      return { allowed: false, limit, remaining: 0, retryAfterSeconds };
    }

    active.push(now);
    store.set(key, { timestamps: active });
    return {
      allowed: true,
      limit,
      remaining: limit - active.length,
      retryAfterSeconds: 0,
    };
  }

  return { check, store };
}

function parseClientIp(headers) {
  const xForwardedFor = headers['x-forwarded-for'];
  if (xForwardedFor) {
    const ips = xForwardedFor.split(',').map((ip) => ip.trim());
    if (ips[0]) return ips[0];
  }
  const xRealIp = headers['x-real-ip'];
  if (xRealIp) return xRealIp.trim();
  return null;
}

test('Rate limiter: allows requests within limit and rejects once exceeded', () => {
  const limiter = createLimiter();
  const testKey = 'test_ip_1';
  const limit = 5;
  const windowSeconds = 60;
  const baseTime = 1000000;

  for (let i = 0; i < limit; i++) {
    const res = limiter.check(testKey, limit, windowSeconds, baseTime + i * 100);
    assert.equal(res.allowed, true, `Attempt ${i + 1} should be allowed`);
    assert.equal(res.remaining, limit - (i + 1));
  }

  // 6th attempt should be blocked
  const blocked = limiter.check(testKey, limit, windowSeconds, baseTime + 500);
  assert.equal(blocked.allowed, false, '6th attempt must be rejected');
  assert.equal(blocked.remaining, 0);
  assert.ok(blocked.retryAfterSeconds > 0, 'Retry-After must be positive');
});

test('Rate limiter: sliding window expires older timestamps', () => {
  const limiter = createLimiter();
  const testKey = 'test_ip_2';
  const limit = 3;
  const windowSeconds = 10;
  const baseTime = 1000000;

  limiter.check(testKey, limit, windowSeconds, baseTime);
  limiter.check(testKey, limit, windowSeconds, baseTime + 1000);
  limiter.check(testKey, limit, windowSeconds, baseTime + 2000);

  // Exceeded at baseTime + 3000
  assert.equal(limiter.check(testKey, limit, windowSeconds, baseTime + 3000).allowed, false);

  // After window expiration (10.1 seconds later)
  const afterWindow = limiter.check(testKey, limit, windowSeconds, baseTime + 10100);
  assert.equal(afterWindow.allowed, true, 'Request after sliding window expiry should be allowed');
});

test('Client IP parser: handles x-forwarded-for chain, x-real-ip, and returns null when missing', () => {
  assert.equal(
    parseClientIp({ 'x-forwarded-for': '203.0.113.195, 70.41.3.18, 150.172.238.178' }),
    '203.0.113.195'
  );
  assert.equal(parseClientIp({ 'x-real-ip': '198.51.100.1' }), '198.51.100.1');
  assert.equal(parseClientIp({}), null, 'Missing IP headers must return null for fail-open behavior');
});

test('Rate limiter: per-email cap on bookings allows 3 per 10 minutes and normalizes email', () => {
  const limiter = createLimiter();
  const limit = 3;
  const windowSeconds = 10 * 60; // 10 minutes
  const baseTime = 1000000;

  const normalizeEmail = (e) => e.trim().toLowerCase();

  // Test that variations of casing and whitespace hit the same bucket
  const emails = ['client@company.com', ' CLIENT@company.com ', 'Client@Company.com\t'];

  for (let i = 0; i < emails.length; i++) {
    const key = `booking_email:${normalizeEmail(emails[i])}`;
    const res = limiter.check(key, limit, windowSeconds, baseTime + i * 1000);
    assert.equal(res.allowed, true, `Booking attempt ${i + 1} for normalized email should be allowed`);
  }

  // 4th attempt for the same email must be blocked
  const keyBlocked = `booking_email:${normalizeEmail('client@COMPANY.com')}`;
  const blocked = limiter.check(keyBlocked, limit, windowSeconds, baseTime + 4000);
  assert.equal(blocked.allowed, false, '4th booking attempt for same email must be rate-limited');
  assert.ok(blocked.retryAfterSeconds > 0);

  // A different email must NOT be affected
  const otherKey = `booking_email:${normalizeEmail('different@company.com')}`;
  const otherAllowed = limiter.check(otherKey, limit, windowSeconds, baseTime + 4000);
  assert.equal(otherAllowed.allowed, true, 'Different email address must have independent rate limit');
});

test('Rate limiter: no global admin lockout, limits remain strictly per-IP', () => {
  const limiter = createLimiter();
  const limit = 5;
  const windowSeconds = 15 * 60; // 15 minutes
  const baseTime = 2000000;

  const attackerIp = '198.51.100.42';
  const ownerIp = '203.0.113.99';

  // Attacker exhausts all 5 attempts
  for (let i = 0; i < limit; i++) {
    const res = limiter.check(`admin_auth:${attackerIp}`, limit, windowSeconds, baseTime + i * 1000);
    assert.equal(res.allowed, true);
  }

  // 6th attempt by attacker is rejected
  const attackerBlocked = limiter.check(`admin_auth:${attackerIp}`, limit, windowSeconds, baseTime + 6000);
  assert.equal(attackerBlocked.allowed, false, 'Attacker IP must be blocked after 5 attempts');

  // Studio owner logging in from different IP must NOT be blocked (no global lockout)
  const ownerResult = limiter.check(`admin_auth:${ownerIp}`, limit, windowSeconds, baseTime + 6000);
  assert.equal(ownerResult.allowed, true, 'Legitimate owner IP must NOT be locked out by attacker');
  assert.equal(ownerResult.remaining, limit - 1);
});
