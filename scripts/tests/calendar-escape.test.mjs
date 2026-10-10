import test from 'node:test';
import assert from 'node:assert/strict';

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function htmlToPlainText(html) {
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&ldquo;/g, '"')
    .replace(/&rdquo;/g, '"')
    .replace(/&bull;/g, '•')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildCalendarEventPayload(booking) {
  const rawCleanName = booking.client_name.replace(/[\r\n]+/g, ' ').trim();
  const safeClientName = escapeHtml(booking.client_name);
  const safeCompany = booking.client_company ? escapeHtml(booking.client_company) : '';
  const safePurpose = booking.purpose ? escapeHtml(booking.purpose) : '';

  const clientNote = safePurpose ? `\nTopic / Purpose:\n${safePurpose}\n` : '';
  const description = `
Client: ${safeClientName}
Email: ${booking.client_email}
${safeCompany ? `Company: ${safeCompany}` : ''}
Booking Reference: ${booking.booking_reference}
Duration: ${booking.duration_minutes} minutes
Client Timezone: ${booking.timezone}
${clientNote}
---
Scheduled via Kryptic.studio Operations Portal.
  `.trim();

  return {
    summary: `Kryptic.studio Session - ${rawCleanName}`,
    description,
  };
}

test('Calendar event payload & email: raw title with escaped HTML body for "O\'Brien & Co <Test>"', () => {
  const booking = {
    id: 'test-obrien',
    booking_reference: 'KS-OBRIEN-123',
    client_name: "O'Brien & Co <Test>",
    client_email: 'contact@obrien.com',
    client_company: "O'Brien Holdings & <Ventures>",
    purpose: 'Review CGI visual pipeline & contract terms',
    start_time: '2026-10-15T10:00:00.000Z',
    end_time: '2026-10-15T10:30:00.000Z',
    duration_minutes: 30,
    timezone: 'Europe/Dublin',
  };

  const { summary, description } = buildCalendarEventPayload(booking);

  // Proves the calendar summary (title) preserves RAW unescaped characters:
  assert.equal(summary, "Kryptic.studio Session - O'Brien & Co <Test>");
  assert.ok(!summary.includes('&amp;'));
  assert.ok(!summary.includes('&#39;'));

  // Proves the HTML description escapes HTML injection vectors:
  assert.ok(description.includes('Client: O&#39;Brien &amp; Co &lt;Test&gt;'));
  assert.ok(description.includes('Company: O&#39;Brien Holdings &amp; &lt;Ventures&gt;'));
  assert.ok(!description.includes('<Test>'));
  assert.ok(!description.includes('<Ventures>'));

  // Proves plain-text email converter unescapes HTML entities back to raw text:
  const htmlBody = `<h1>Request: ${escapeHtml(booking.client_name)}</h1><p>Client: ${escapeHtml(booking.client_name)}</p>`;
  const plainTextBody = htmlToPlainText(htmlBody);
  assert.ok(plainTextBody.includes("Request: O'Brien & Co <Test>"));
  assert.ok(plainTextBody.includes("Client: O'Brien & Co <Test>"));
});

test('Calendar event payload: HTML-escapes description fields to prevent XSS injection', () => {
  const dangerousBooking = {
    id: 'test-id-1',
    booking_reference: 'KS-TEST-XSS',
    client_name: '<script>alert("XSS")</script> Alice & Bob',
    client_email: 'alice@example.com',
    client_company: 'Evil <Corp> & "Partners"',
    purpose: 'Discuss <b>exploit</b> & potential "vulnerabilities" <iframe src="evil.com">',
    start_time: '2026-10-15T10:00:00.000Z',
    end_time: '2026-10-15T10:30:00.000Z',
    duration_minutes: 30,
    timezone: 'America/New_York',
  };

  const { summary, description } = buildCalendarEventPayload(dangerousBooking);

  // Title retains raw name (cleaned of CRLF)
  assert.equal(summary, 'Kryptic.studio Session - <script>alert("XSS")</script> Alice & Bob');

  // Description escapes HTML tags
  assert.ok(!description.includes('<script>'));
  assert.ok(!description.includes('<Corp>'));
  assert.ok(!description.includes('<b>exploit</b>'));
  assert.ok(!description.includes('<iframe'));

  assert.ok(description.includes('&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt; Alice &amp; Bob'));
  assert.ok(description.includes('Evil &lt;Corp&gt; &amp; &quot;Partners&quot;'));
  assert.ok(description.includes('Discuss &lt;b&gt;exploit&lt;/b&gt; &amp; potential &quot;vulnerabilities&quot; &lt;iframe src=&quot;evil.com&quot;&gt;'));
});
