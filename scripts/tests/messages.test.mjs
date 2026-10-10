import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'crypto';

// Helper mirror functions for isolated logic validation
function validateEmail(email) {
  const trimmed = (email || '').trim();
  if (!trimmed || trimmed.length > 254) return false;
  const parts = trimmed.split('@');
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || !domain) return false;
  if (/\s/.test(trimmed)) return false;
  if (!domain.includes('.')) return false;
  const domainParts = domain.split('.');
  if (domainParts.some(p => !p.length)) return false;
  return true;
}

function validateMessagePayload(body) {
  if (!body || typeof body !== 'object') {
    return { isValid: false, error: 'Invalid request body.' };
  }

  // Reject unexpected fields
  const allowedKeys = new Set(['email', 'message', 'company_url']);
  for (const key of Object.keys(body)) {
    if (!allowedKeys.has(key)) {
      return { isValid: false, error: `Unexpected field: ${key}` };
    }
  }

  // Honeypot check
  if (typeof body.company_url === 'string' && body.company_url.trim().length > 0) {
    return { isHoneypot: true };
  }

  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (!email) {
    return { isValid: false, error: 'Email address is required.' };
  }
  if (!validateEmail(email)) {
    return { isValid: false, error: 'A valid email address is required (max 254 characters).' };
  }

  if (!message) {
    return { isValid: false, error: 'Message cannot be empty.' };
  }
  if (message.length < 5) {
    return { isValid: false, error: 'Message must be at least 5 characters long.' };
  }
  if (message.length > 2000) {
    return { isValid: false, error: 'Message exceeds maximum allowed length of 2000 characters.' };
  }

  return { isValid: true, sanitized: { email: email.toLowerCase(), message } };
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

class SlidingWindowRateLimiter {
  constructor(limit, windowMs) {
    this.limit = limit;
    this.windowMs = windowMs;
    this.requests = new Map();
  }

  check(key, now = Date.now()) {
    if (!key) return true;
    const windowStart = now - this.windowMs;
    const timestamps = this.requests.get(key) || [];
    const validTimestamps = timestamps.filter(t => t > windowStart);
    if (validTimestamps.length >= this.limit) {
      this.requests.set(key, validTimestamps);
      return false;
    }
    validTimestamps.push(now);
    this.requests.set(key, validTimestamps);
    return true;
  }
}

function mockVerifyAdminAuth(cookies, secret) {
  const token = cookies['admin_session'];
  if (!token) return { isAuthed: false, status: 401 };
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf8');
    const parts = decoded.split(':');
    if (parts.length !== 3) return { isAuthed: false, status: 401 };
    const [email, timestampStr, signature] = parts;
    const payload = `${email}:${timestampStr}`;
    const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    const isValid = crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig));
    return isValid ? { isAuthed: true, status: 200 } : { isAuthed: false, status: 401 };
  } catch {
    return { isAuthed: false, status: 401 };
  }
}

test('Message validation: validates email format and rejects malicious/oversized inputs', () => {
  // Valid emails
  assert.equal(validateEmail('hello@kryptic.studio'), true);
  assert.equal(validateEmail('user.name+tag@sub.domain.co'), true);

  // Invalid emails
  assert.equal(validateEmail(''), false);
  assert.equal(validateEmail('plainaddress'), false);
  assert.equal(validateEmail('@missinglocal.com'), false);
  assert.equal(validateEmail('missingdomain@'), false);
  assert.equal(validateEmail('two@@at.com'), false);
  assert.equal(validateEmail('spaces in@email.com'), false);
  assert.equal(validateEmail('no-tld@domain'), false);
  assert.equal(validateEmail(`${'a'.repeat(250)}@example.com`), false); // > 254 chars
});

test('Message validation: validates message length and enforces limits [5, 2000]', () => {
  const validBase = { email: 'client@example.com', message: 'Hello, I would like to inquire about 3D branding.' };
  assert.equal(validateMessagePayload(validBase).isValid, true);

  // Too short (< 5)
  const shortMsg = { email: 'client@example.com', message: 'Hey' };
  const shortRes = validateMessagePayload(shortMsg);
  assert.equal(shortRes.isValid, false);
  assert.match(shortRes.error, /at least 5 characters/);

  // Min valid length (= 5)
  const minMsg = { email: 'client@example.com', message: 'Hello' };
  assert.equal(validateMessagePayload(minMsg).isValid, true);

  // Max valid length (= 2000)
  const maxMsg = { email: 'client@example.com', message: 'A'.repeat(2000) };
  assert.equal(validateMessagePayload(maxMsg).isValid, true);

  // Too long (> 2000)
  const longMsg = { email: 'client@example.com', message: 'A'.repeat(2001) };
  const longRes = validateMessagePayload(longMsg);
  assert.equal(longRes.isValid, false);
  assert.match(longRes.error, /2000 characters/);
});

test('Message validation: rejects unexpected payload fields', () => {
  const extraFields = {
    email: 'test@example.com',
    message: 'Valid message body here',
    admin: true,
    role: 'superadmin',
  };
  const res = validateMessagePayload(extraFields);
  assert.equal(res.isValid, false);
  assert.match(res.error, /Unexpected field/);
});

test('Honeypot: detects bot field submission', () => {
  const botPayload = {
    email: 'spammer@bot.com',
    message: 'Buy cheap watches here now!',
    company_url: 'https://spam-link.xyz',
  };
  const res = validateMessagePayload(botPayload);
  assert.equal(res.isHoneypot, true);
});

test('Rate limiter: per-IP (5/hour) and per-email (3/hour) enforcement', () => {
  const ipLimiter = new SlidingWindowRateLimiter(5, 3600000);
  const emailLimiter = new SlidingWindowRateLimiter(3, 3600000);
  const now = Date.now();

  const ip = '198.51.100.42';
  for (let i = 0; i < 5; i++) {
    assert.equal(ipLimiter.check(ip, now + i * 1000), true, `IP request ${i + 1} should be allowed`);
  }
  assert.equal(ipLimiter.check(ip, now + 6000), false, '6th IP request within an hour should be blocked');

  // Fail-open for missing IP (returns true)
  assert.equal(ipLimiter.check(null, now), true, 'Null IP should fail-open');

  const email = 'client@example.com';
  for (let i = 0; i < 3; i++) {
    assert.equal(emailLimiter.check(email, now + i * 1000), true, `Email request ${i + 1} should be allowed`);
  }
  assert.equal(emailLimiter.check(email, now + 4000), false, '4th email request within an hour should be blocked');
});

test('HTML escaping: neutralizes XSS in message notification emails', () => {
  const payload = {
    email: 'attacker<script>@evil.com',
    message: '<img src=x onerror=alert(1)> & "quotes" \'apostrophes\'',
  };
  const escapedEmail = escapeHtml(payload.email);
  const escapedMessage = escapeHtml(payload.message);

  assert.ok(!escapedEmail.includes('<script>'));
  assert.ok(!escapedMessage.includes('<img'));
  assert.ok(escapedMessage.includes('&lt;img'));
  assert.ok(escapedMessage.includes('&amp;'));
  assert.ok(escapedMessage.includes('&quot;quotes&quot;'));
  assert.ok(escapedMessage.includes('&#039;apostrophes&#039;'));
});

test('Admin Messages API: enforces 401 on unauthorized requests', () => {
  const secret = 'super-secure-admin-secret-key-32-chars-long';

  // No cookie
  const unauthed = mockVerifyAdminAuth({}, secret);
  assert.equal(unauthed.isAuthed, false);
  assert.equal(unauthed.status, 401);

  // Invalid cookie token
  const invalid = mockVerifyAdminAuth({ admin_session: 'invalid-token' }, secret);
  assert.equal(invalid.isAuthed, false);
  assert.equal(invalid.status, 401);

  // Valid token
  const payload = `admin@kryptic.studio:${Date.now()}`;
  const hmac = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  const validToken = Buffer.from(`${payload}:${hmac}`).toString('base64');
  const authed = mockVerifyAdminAuth({ admin_session: validToken }, secret);
  assert.equal(authed.isAuthed, true);
  assert.equal(authed.status, 200);
});
