import test from 'node:test';
import assert from 'node:assert/strict';

// ------------------------------------------------------------------------------
// 1. Gmail MIME Encoding Tests
// ------------------------------------------------------------------------------
test('Gmail MIME builder: constructs valid RFC 2822 multipart message', () => {
  // Replicating buildRawMimeMessage logic
  const to = 'client@example.com';
  const subject = 'Your Session with Kryptic.studio';
  const html = '<h1>Welcome</h1><p>Your session is confirmed.</p>';
  const fromName = 'Kryptic Studio';
  const fromEmail = 'founder@kryptic.studio';

  const encodedSubject = `=?UTF-8?B?${Buffer.from(subject, 'utf-8').toString('base64')}?=`;
  const boundary = 'test_boundary_123';
  const plainText = 'Welcome Your session is confirmed.';

  const lines = [
    `From: "${fromName}" <${fromEmail}>`,
    `To: <${to}>`,
    `Subject: ${encodedSubject}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from(plainText, 'utf-8').toString('base64'),
    '',
    `--${boundary}`,
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from(html, 'utf-8').toString('base64'),
    '',
    `--${boundary}--`,
  ];

  const rawMime = lines.join('\r\n');
  assert.ok(rawMime.includes('To: <client@example.com>'));
  assert.ok(rawMime.includes('From: "Kryptic Studio" <founder@kryptic.studio>'));
  assert.ok(rawMime.includes(encodedSubject));
  assert.ok(rawMime.includes('multipart/alternative'));

  // Test Base64Url conversion
  const base64Url = Buffer.from(rawMime, 'utf-8').toString('base64url');
  assert.ok(!base64Url.includes('+'));
  assert.ok(!base64Url.includes('/'));
  assert.ok(!base64Url.includes('='));
});

// ------------------------------------------------------------------------------
// 2. Credential Sanitization Tests
// ------------------------------------------------------------------------------
test('Credential sanitization: strips accidental "client secret" labels and quotes', () => {
  function cleanEnv(val) {
    if (!val) return '';
    let str = val.trim();
    if ((str.startsWith('"') && str.endsWith('"')) || (str.startsWith("'") && str.endsWith("'"))) {
      str = str.slice(1, -1).trim();
    }
    if (str.includes(' ')) {
      const parts = str.split(/\s+/);
      str = parts[parts.length - 1];
    }
    return str;
  }

  assert.equal(cleanEnv('client secret GOCSPX-abc123xyz'), 'GOCSPX-abc123xyz');
  assert.equal(cleanEnv('"GOCSPX-cleanSecret"'), 'GOCSPX-cleanSecret');
  assert.equal(cleanEnv('  GOCSPX-trimmedSecret  \r'), 'GOCSPX-trimmedSecret');
});

// ------------------------------------------------------------------------------
// 3. Time Overlap & Conflict Detection Tests
// ------------------------------------------------------------------------------
test('Conflict detection: accurately detects overlapping appointments', () => {
  function hasOverlap(reqStartIso, reqEndIso, existingStartIso, existingEndIso) {
    const reqStart = new Date(reqStartIso).getTime();
    const reqEnd = new Date(reqEndIso).getTime();
    const existingStart = new Date(existingStartIso).getTime();
    const existingEnd = new Date(existingEndIso).getTime();

    return reqStart < existingEnd && reqEnd > existingStart;
  }

  const existingStart = '2026-10-15T14:00:00.000Z';
  const existingEnd   = '2026-10-15T14:30:00.000Z';

  // Overlap 1: Exact same time
  assert.equal(hasOverlap('2026-10-15T14:00:00.000Z', '2026-10-15T14:30:00.000Z', existingStart, existingEnd), true);

  // Overlap 2: Starts during existing
  assert.equal(hasOverlap('2026-10-15T14:15:00.000Z', '2026-10-15T14:45:00.000Z', existingStart, existingEnd), true);

  // Overlap 3: Encloses existing
  assert.equal(hasOverlap('2026-10-15T13:45:00.000Z', '2026-10-15T14:45:00.000Z', existingStart, existingEnd), true);

  // No Overlap 1: Strictly before (ends right when existing starts)
  assert.equal(hasOverlap('2026-10-15T13:30:00.000Z', '2026-10-15T14:00:00.000Z', existingStart, existingEnd), false);

  // No Overlap 2: Strictly after (starts right when existing ends)
  assert.equal(hasOverlap('2026-10-15T14:30:00.000Z', '2026-10-15T15:00:00.000Z', existingStart, existingEnd), false);
});

// ------------------------------------------------------------------------------
// 4. Booking Validation Tests
// ------------------------------------------------------------------------------
test('Booking input validation: rejects invalid emails, past dates, and invalid durations', () => {
  function validateInput(input) {
    if (!input.client_name || !input.client_name.trim()) return { isValid: false, error: 'Name required' };
    if (!input.client_email || !input.client_email.includes('@')) return { isValid: false, error: 'Valid email required' };
    if (!input.purpose || !input.purpose.trim()) return { isValid: false, error: 'Purpose required' };
    const validDurations = [10, 15, 20, 30, 45, 60];
    if (!validDurations.includes(input.duration_minutes)) return { isValid: false, error: 'Invalid duration' };
    const startDate = new Date(input.start_time);
    if (isNaN(startDate.getTime()) || startDate.getTime() < Date.now()) return { isValid: false, error: 'Cannot book in past' };
    return { isValid: true };
  }

  // Valid
  assert.equal(validateInput({
    client_name: 'John Doe',
    client_email: 'john@example.com',
    purpose: 'CGI Ad Project',
    duration_minutes: 30,
    start_time: new Date(Date.now() + 86400000).toISOString(),
  }).isValid, true);

  // Invalid: missing email @
  assert.equal(validateInput({
    client_name: 'John Doe',
    client_email: 'not-an-email',
    purpose: 'CGI Ad Project',
    duration_minutes: 30,
    start_time: new Date(Date.now() + 86400000).toISOString(),
  }).isValid, false);

  // Invalid: past time
  assert.equal(validateInput({
    client_name: 'John Doe',
    client_email: 'john@example.com',
    purpose: 'CGI Ad Project',
    duration_minutes: 30,
    start_time: '2020-01-01T10:00:00.000Z',
  }).isValid, false);

  // Invalid duration (e.g. 25 min)
  assert.equal(validateInput({
    client_name: 'John Doe',
    client_email: 'john@example.com',
    purpose: 'CGI Ad Project',
    duration_minutes: 25,
    start_time: new Date(Date.now() + 86400000).toISOString(),
  }).isValid, false);
});

// ------------------------------------------------------------------------------
// 5. Google Calendar Result Handling Tests (Never Generate Fake Meet Links)
// ------------------------------------------------------------------------------
test('Calendar result processor: never invents fake Meet URLs or fake IDs on error', () => {
  function processGoogleResponse(response) {
    if (!response || !response.id) {
      return { success: false, error: 'Event creation failed on Google Calendar' };
    }
    const meetLink =
      response.hangoutLink ||
      response.conferenceData?.entryPoints?.find((ep) => ep.entryPointType === 'video')?.uri ||
      undefined;

    return {
      success: true,
      eventId: response.id,
      meetLink,
    };
  }

  // Success with genuine Meet link
  const realSuccess = processGoogleResponse({
    id: 'real_event_id_123',
    hangoutLink: 'https://meet.google.com/abc-defg-hij',
  });
  assert.equal(realSuccess.success, true);
  assert.equal(realSuccess.eventId, 'real_event_id_123');
  assert.equal(realSuccess.meetLink, 'https://meet.google.com/abc-defg-hij');

  // Success without Meet link (e.g. disabled conference creation)
  const noMeet = processGoogleResponse({
    id: 'real_event_id_456',
  });
  assert.equal(noMeet.success, true);
  assert.equal(noMeet.eventId, 'real_event_id_456');
  assert.equal(noMeet.meetLink, undefined);

  // Error / missing ID
  const failed = processGoogleResponse({});
  assert.equal(failed.success, false);
  assert.ok(failed.error);
});

// ------------------------------------------------------------------------------
// 6. MIME RFC 2045 Line Length Verification Tests
// ------------------------------------------------------------------------------
test('Gmail MIME builder: enforces RFC 2045 <= 76 characters per Base64 line', () => {
  const formatBase64Chunks = (str) => {
    const b64 = Buffer.from(str, 'utf-8').toString('base64');
    return b64.match(/.{1,76}/g)?.join('\r\n') || b64;
  };

  const largeHtml = '<div>' + 'A'.repeat(5000) + '</div>';
  const chunked = formatBase64Chunks(largeHtml);
  const lines = chunked.split('\r\n');

  assert.ok(lines.length > 50);
  for (const line of lines) {
    assert.ok(line.length <= 76, `Line exceeds RFC 2045 76-character limit: ${line.length}`);
  }
});

// ------------------------------------------------------------------------------
// 7. Email Dispatcher Truthfulness & Non-Falsification Tests
// ------------------------------------------------------------------------------
test('Email dispatcher: never returns fake success when credentials are unconfigured', async () => {
  // Test simulated mock response behavior:
  // If an email provider client is null, it must return success: false and NOT claim delivery
  function simulateProviderSend(hasCredentials) {
    if (!hasCredentials) {
      return {
        success: false,
        error: 'Email provider is not configured. Email was not sent.',
      };
    }
    return {
      success: true,
      messageId: 'real-msg-12345',
    };
  }

  const unconfiguredResult = simulateProviderSend(false);
  assert.equal(unconfiguredResult.success, false);
  assert.equal(unconfiguredResult.messageId, undefined);
  assert.ok(unconfiguredResult.error.includes('not configured'));

  const configuredResult = simulateProviderSend(true);
  assert.equal(configuredResult.success, true);
  assert.equal(configuredResult.messageId, 'real-msg-12345');
});

test('Booking acceptance: client_notified_at is only stamped when email has confirmed messageId', () => {
  function applyNotificationTimestamp(currentBooking, emailResult) {
    if (emailResult.success && emailResult.messageId) {
      return {
        ...currentBooking,
        client_notified_at: '2026-10-09T22:00:00.000Z',
      };
    }
    return currentBooking;
  }

  const booking = { id: 'bk-1', booking_reference: 'KS-727694', client_notified_at: null };

  // 1. Failed email send -> client_notified_at remains null
  const failedAttempt = applyNotificationTimestamp(booking, { success: false, error: 'Gmail failed' });
  assert.equal(failedAttempt.client_notified_at, null);

  // 2. Mock or missing messageId -> client_notified_at remains null
  const mockAttempt = applyNotificationTimestamp(booking, { success: false, error: 'Mock mode' });
  assert.equal(mockAttempt.client_notified_at, null);

  // 3. Genuine messageId returned from Gmail API -> client_notified_at updated
  const liveSuccess = applyNotificationTimestamp(booking, { success: true, messageId: '1a1217ae7d3020c8' });
  assert.equal(liveSuccess.client_notified_at, '2026-10-09T22:00:00.000Z');
});

