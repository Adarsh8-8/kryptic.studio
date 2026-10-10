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

function buildCalendarEventPayload(booking) {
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
    summary: `Kryptic.studio Session - ${safeClientName}`,
    description,
  };
}

test('Calendar event payload: HTML-escapes client_name, company, and purpose', () => {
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

  // Check summary
  assert.ok(!summary.includes('<script>'));
  assert.ok(!summary.includes('</script>'));
  assert.ok(summary.includes('&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt; Alice &amp; Bob'));

  // Check description
  assert.ok(!description.includes('<script>'));
  assert.ok(!description.includes('<Corp>'));
  assert.ok(!description.includes('<b>exploit</b>'));
  assert.ok(!description.includes('<iframe'));

  assert.ok(description.includes('&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt; Alice &amp; Bob'));
  assert.ok(description.includes('Evil &lt;Corp&gt; &amp; &quot;Partners&quot;'));
  assert.ok(description.includes('Discuss &lt;b&gt;exploit&lt;/b&gt; &amp; potential &quot;vulnerabilities&quot; &lt;iframe src=&quot;evil.com&quot;&gt;'));
});

test('Calendar event payload: handles benign inputs without corruption', () => {
  const normalBooking = {
    id: 'test-id-2',
    booking_reference: 'KS-TEST-NORM',
    client_name: 'John Doe',
    client_email: 'john@acme.com',
    client_company: 'Acme Studio',
    purpose: 'Discuss cinematic 3D campaign',
    start_time: '2026-10-15T14:00:00.000Z',
    end_time: '2026-10-15T14:45:00.000Z',
    duration_minutes: 45,
    timezone: 'Europe/London',
  };

  const { summary, description } = buildCalendarEventPayload(normalBooking);

  assert.equal(summary, 'Kryptic.studio Session - John Doe');
  assert.ok(description.includes('Client: John Doe'));
  assert.ok(description.includes('Company: Acme Studio'));
  assert.ok(description.includes('Discuss cinematic 3D campaign'));
});
