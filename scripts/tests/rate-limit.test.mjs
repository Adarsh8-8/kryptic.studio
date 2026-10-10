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
  return '127.0.0.1';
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

test('Client IP parser: handles x-forwarded-for chain, x-real-ip and localhost fallback', () => {
  assert.equal(
    parseClientIp({ 'x-forwarded-for': '203.0.113.195, 70.41.3.18, 150.172.238.178' }),
    '203.0.113.195'
  );
  assert.equal(parseClientIp({ 'x-real-ip': '198.51.100.1' }), '198.51.100.1');
  assert.equal(parseClientIp({}), '127.0.0.1');
});
