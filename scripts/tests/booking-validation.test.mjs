import test from 'node:test';
import assert from 'node:assert/strict';

function validateBookingInput(input) {
  if (!input.client_name || !input.client_name.trim()) {
    return { isValid: false, error: 'Full name is required.' };
  }
  if (input.client_name.trim().length > 100) {
    return { isValid: false, error: 'Full name must not exceed 100 characters.' };
  }

  const email = (input.client_email || '').trim();
  if (!email || !email.includes('@') || email.length > 254) {
    return { isValid: false, error: 'A valid email address is required (maximum 254 characters).' };
  }
  const atParts = email.split('@');
  if (atParts.length !== 2 || !atParts[0] || !atParts[1] || /\s/.test(email)) {
    return { isValid: false, error: 'A valid email address is required.' };
  }

  if (input.client_company && input.client_company.trim().length > 100) {
    return { isValid: false, error: 'Company name must not exceed 100 characters.' };
  }

  if (!input.purpose || !input.purpose.trim()) {
    return { isValid: false, error: 'Meeting purpose is required.' };
  }
  if (input.purpose.trim().length > 1000) {
    return { isValid: false, error: 'Meeting purpose must not exceed 1000 characters.' };
  }

  const validDurations = [10, 15, 20, 30, 45, 60];
  if (!validDurations.includes(input.duration_minutes)) {
    return { isValid: false, error: 'Invalid duration.' };
  }
  const startDate = new Date(input.start_time);
  if (isNaN(startDate.getTime())) {
    return { isValid: false, error: 'Invalid start time.' };
  }
  if (startDate.getTime() < Date.now()) {
    return { isValid: false, error: 'Cannot book appointments in the past.' };
  }

  return { isValid: true };
}

function stripHeaderCrLf(val) {
  return val.replace(/[\r\n]+/g, ' ').trim();
}

test('Booking validation: enforces length caps', () => {
  const futureTime = new Date(Date.now() + 86400000).toISOString();
  const baseValid = {
    client_name: 'John Doe',
    client_email: 'john@example.com',
    client_company: 'Acme Corp',
    purpose: 'Strategy consultation for new brand launch',
    duration_minutes: 30,
    start_time: futureTime,
  };

  // Base valid input passes
  assert.equal(validateBookingInput(baseValid).isValid, true);

  // Name > 100 rejected
  const longName = { ...baseValid, client_name: 'A'.repeat(101) };
  assert.equal(validateBookingInput(longName).isValid, false);
  assert.match(validateBookingInput(longName).error, /100 characters/);

  // Name = 100 accepted
  const maxName = { ...baseValid, client_name: 'A'.repeat(100) };
  assert.equal(validateBookingInput(maxName).isValid, true);

  // Email > 254 rejected
  const longEmail = { ...baseValid, client_email: `${'a'.repeat(245)}@example.com` };
  assert.equal(validateBookingInput(longEmail).isValid, false);

  // Company > 100 rejected
  const longCompany = { ...baseValid, client_company: 'C'.repeat(101) };
  assert.equal(validateBookingInput(longCompany).isValid, false);
  assert.match(validateBookingInput(longCompany).error, /100 characters/);

  // Purpose > 1000 rejected
  const longPurpose = { ...baseValid, purpose: 'P'.repeat(1001) };
  assert.equal(validateBookingInput(longPurpose).isValid, false);
  assert.match(validateBookingInput(longPurpose).error, /1000 characters/);

  // Purpose = 1000 accepted
  const maxPurpose = { ...baseValid, purpose: 'P'.repeat(1000) };
  assert.equal(validateBookingInput(maxPurpose).isValid, true);
});

test('Header CRLF stripping: neutralizes carriage return and newline injections', () => {
  const maliciousInput = "John Doe\r\nBcc: victim@example.com\r\nX-Injected: attack";
  const sanitized = stripHeaderCrLf(maliciousInput);

  assert.ok(!sanitized.includes('\r'), 'Must not contain carriage return');
  assert.ok(!sanitized.includes('\n'), 'Must not contain line feed');
  assert.equal(sanitized, 'John Doe Bcc: victim@example.com X-Injected: attack');
});
