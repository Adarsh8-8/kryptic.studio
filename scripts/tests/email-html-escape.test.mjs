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

function renderOwnerEmail(booking) {
  const safeClientName = escapeHtml(booking.client_name);
  const safeCompany = booking.client_company ? escapeHtml(booking.client_company) : null;
  const safePurpose = escapeHtml(booking.purpose);

  return `
    <h1>Consultation Request: ${safeClientName}</h1>
    <div>Client: ${safeClientName} ${safeCompany ? `(${safeCompany})` : ''}</div>
    <div>Purpose: &ldquo;${safePurpose}&rdquo;</div>
  `;
}

function renderClientConfirmationEmail(booking) {
  const safeClientName = escapeHtml(booking.client_name);
  const safePurpose = escapeHtml(booking.purpose);

  return `
    <p>Hello ${safeClientName}, your session has been approved.</p>
    <div>Topic: ${safePurpose}</div>
  `;
}

function renderClientDeclinedEmail(booking, reason) {
  const safeClientName = escapeHtml(booking.client_name);
  const safeReason = reason ? escapeHtml(reason) : '';

  return `
    <p>Hello ${safeClientName},</p>
    ${safeReason ? `<div>Note: ${safeReason}</div>` : ''}
  `;
}

test('HTML escaping: neutralizes HTML special characters', () => {
  assert.equal(escapeHtml('<script>alert("xss")</script>'), '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
  assert.equal(escapeHtml("Tom & Jerry's"), 'Tom &amp; Jerry&#39;s');
  assert.equal(escapeHtml(null), '');
  assert.equal(escapeHtml(undefined), '');
});

test('Email templates: HTML-escape client_name, company, purpose and reason', () => {
  const attackBooking = {
    client_name: '<script>alert("name")</script>',
    client_company: '<img src=x onerror=alert(1)>',
    purpose: 'Let\'s test <iframe src="evil.com"></iframe> & "quotes"',
  };

  // 1. Owner Notification Email
  const ownerHtml = renderOwnerEmail(attackBooking);
  assert.ok(!ownerHtml.includes('<script>alert("name")</script>'));
  assert.ok(ownerHtml.includes('&lt;script&gt;alert(&quot;name&quot;)&lt;/script&gt;'));
  assert.ok(!ownerHtml.includes('<img src=x'));
  assert.ok(ownerHtml.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.ok(!ownerHtml.includes('<iframe'));
  assert.ok(ownerHtml.includes('&lt;iframe src=&quot;evil.com&quot;&gt;&lt;/iframe&gt;'));

  // 2. Client Confirmation Email
  const confirmHtml = renderClientConfirmationEmail(attackBooking);
  assert.ok(!confirmHtml.includes('<script>alert("name")</script>'));
  assert.ok(confirmHtml.includes('&lt;script&gt;alert(&quot;name&quot;)&lt;/script&gt;'));
  assert.ok(!confirmHtml.includes('<iframe'));
  assert.ok(confirmHtml.includes('&lt;iframe src=&quot;evil.com&quot;&gt;&lt;/iframe&gt;'));

  // 3. Client Decline Email
  const declineHtml = renderClientDeclinedEmail(attackBooking, 'Declined due to <script>hack</script>');
  assert.ok(!declineHtml.includes('<script>alert("name")</script>'));
  assert.ok(!declineHtml.includes('<script>hack</script>'));
  assert.ok(declineHtml.includes('&lt;script&gt;hack&lt;/script&gt;'));
});
