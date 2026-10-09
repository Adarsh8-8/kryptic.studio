/**
 * Kryptic.studio — Booking & Manual Approval System Test Suite
 * Tests end-to-end booking service, admin auth, conflict check, idempotency, and templates.
 */

import {
  createBookingRequest,
  acceptBookingRequest,
  declineBookingRequest,
  checkBookingConflict,
  listBookings,
  getBookingById,
} from '../lib/bookings/service';

import {
  authenticateAdminCredentials,
  createAdminToken,
  verifyAdminToken,
} from '../lib/admin/auth';

import {
  buildOwnerNotificationHtml,
  buildClientConfirmationHtml,
  buildClientDeclinedHtml,
} from '../lib/email/resend';

async function runTests() {
  console.log('====================================================');
  console.log('🧪 RUNNING KRYPTIC.STUDIO BOOKING SYSTEM TEST SUITE');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, detail?: string) {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName}${detail ? ` -> ${detail}` : ''}`);
      failed++;
    }
  }

  // ---------------------------------------------------------------------------
  // 1. ADMIN AUTHENTICATION TESTS
  // ---------------------------------------------------------------------------
  console.log('1. Admin Authentication & Session Security:');

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@kryptic.studio').toLowerCase();
  const adminPass = process.env.ADMIN_PASSWORD || 'KrypticStudio2025!';

  const validCreds = authenticateAdminCredentials(adminEmail, adminPass);
  assert(validCreds, 'Correct admin credentials authenticate successfully');

  const invalidPassword = authenticateAdminCredentials(adminEmail, 'wrong-password-123');
  assert(!invalidPassword, 'Incorrect admin password rejected');

  const invalidEmail = authenticateAdminCredentials('hacker@evil.com', adminPass);
  assert(!invalidEmail, 'Incorrect admin email rejected');

  const token = createAdminToken(adminEmail);
  assert(typeof token === 'string' && token.length > 30, 'HMAC admin session token generated');

  const verifiedSession = verifyAdminToken(token);
  assert(verifiedSession.valid && verifiedSession.email === adminEmail, 'Session token verifies securely with HMAC');

  const tamperedToken = token.slice(0, -6) + 'abcdef';
  const tamperedVerification = verifyAdminToken(tamperedToken);
  assert(!tamperedVerification.valid, 'Tampered session token rejected cryptographically');

  // ---------------------------------------------------------------------------
  // 2. CREATE BOOKING REQUEST (PENDING STATUS)
  // ---------------------------------------------------------------------------
  console.log('\n2. Booking Request Creation:');

  // Tomorrow at 14:00 UTC
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(14, 0, 0, 0);

  const booking1 = await createBookingRequest({
    client_name: 'Alex Mercer',
    client_email: 'alex.mercer@gmail.com',
    client_company: 'Apex Vision',
    purpose: 'Complete Brand Identity & CGI Commercials for Global Launch',
    duration_minutes: 30,
    start_time: tomorrow.toISOString(),
    timezone: 'America/New_York',
  });

  assert(Boolean(booking1.id), 'Booking record created with unique ID');
  assert(booking1.status === 'pending', 'Booking created with "pending" status');
  assert(booking1.booking_reference.startsWith('KS-'), `Booking reference generated (${booking1.booking_reference})`);
  assert(booking1.duration_minutes === 30, 'Duration correctly recorded as 30 minutes');

  const retrieved = await getBookingById(booking1.id);
  assert(retrieved?.id === booking1.id, 'Booking retrieved by ID');

  // ---------------------------------------------------------------------------
  // 3. CONFLICT CHECKING & PREVENTING DOUBLE BOOKING
  // ---------------------------------------------------------------------------
  console.log('\n3. Conflict Detection:');

  // Slot conflict check before acceptance (pending bookings do not block availability)
  const slotConflictPre = await checkBookingConflict(booking1.start_time, booking1.end_time);
  assert(!slotConflictPre.hasConflict, 'Pending booking does not block availability until confirmed');

  // ---------------------------------------------------------------------------
  // 4. ADMIN ACCEPT FLOW & GOOGLE MEET GENERATION
  // ---------------------------------------------------------------------------
  console.log('\n4. Admin Approval & Confirmation:');

  const accepted = await acceptBookingRequest(booking1.id);
  assert(accepted.status === 'confirmed', 'Booking transitioned to "confirmed" status');
  assert(Boolean(accepted.google_calendar_event_id), 'Google Calendar event reference recorded');
  assert(Boolean(accepted.google_meet_link), `Google Meet link generated (${accepted.google_meet_link})`);

  // Now the slot IS blocked
  const slotConflictPost = await checkBookingConflict(booking1.start_time, booking1.end_time);
  assert(slotConflictPost.hasConflict, 'Confirmed booking now blocks the slot from duplicate bookings');

  // Try to create an overlapping booking request at the exact same time: must be blocked
  let conflictBlocked = false;
  try {
    await createBookingRequest({
      client_name: 'Competitor Client',
      client_email: 'competitor@example.com',
      purpose: 'Overlap Test',
      duration_minutes: 30,
      start_time: tomorrow.toISOString(),
      timezone: 'America/New_York',
    });
  } catch (err: any) {
    conflictBlocked = true;
  }
  assert(conflictBlocked, 'Submitting an overlapping booking against confirmed session is blocked by server conflict check');

  // Idempotency check: accepting the same booking again should not fail or duplicate
  const reAccepted = await acceptBookingRequest(booking1.id);
  assert(reAccepted.status === 'confirmed', 'Repeated accept is idempotent (returns confirmed)');
  assert(reAccepted.google_meet_link === accepted.google_meet_link, 'Meet link preserved on repeated accept');

  // Verify that an 'accepted' status booking also blocks slot conflicts
  const acceptedBooking = await createBookingRequest({
    client_name: 'Accepted Status Client',
    client_email: 'accepted@example.com',
    purpose: 'Status check',
    duration_minutes: 15,
    start_time: new Date(Date.now() + 86400000 * 3).toISOString(),
    timezone: 'UTC',
  });
  // Manually transition to 'accepted' in memory store
  const { memoryBookingStore } = await import('../lib/supabase/server');
  memoryBookingStore.update(acceptedBooking.id, { status: 'accepted' });
  const acceptedConflict = await checkBookingConflict(acceptedBooking.start_time, acceptedBooking.end_time);
  assert(acceptedConflict.hasConflict, 'Booking with "accepted" status also triggers slot conflict');

  // ---------------------------------------------------------------------------
  // 5. ADMIN DECLINE FLOW
  // ---------------------------------------------------------------------------
  console.log('\n5. Admin Decline Flow:');

  // Create another non-overlapping booking for the decline test (2 hours later)
  const laterTime = new Date(tomorrow);
  laterTime.setHours(tomorrow.getHours() + 2);

  const bookingToDecline = await createBookingRequest({
    client_name: 'Secondary Client',
    client_email: 'secondary@example.com',
    purpose: 'Decline Test Consultation',
    duration_minutes: 20,
    start_time: laterTime.toISOString(),
    timezone: 'America/New_York',
  });

  const declined = await declineBookingRequest(bookingToDecline.id, 'Scheduling capacity full for requested week');
  assert(declined.status === 'declined', 'Booking transitioned to "declined" status');

  // Repeated decline is idempotent
  const reDeclined = await declineBookingRequest(bookingToDecline.id);
  assert(reDeclined.status === 'declined', 'Repeated decline is idempotent');

  // ---------------------------------------------------------------------------
  // 6. EMAIL TEMPLATE RENDERING
  // ---------------------------------------------------------------------------
  console.log('\n6. Email Template Validation:');

  const ownerHtml = buildOwnerNotificationHtml(booking1);
  assert(ownerHtml.includes(booking1.booking_reference), 'Owner email HTML contains booking reference');
  assert(ownerHtml.includes(booking1.client_name), 'Owner email HTML contains client name');
  assert(ownerHtml.includes('Review Request in Admin Dashboard'), 'Owner email HTML contains admin dashboard review CTA');

  const clientConfirmHtml = buildClientConfirmationHtml(accepted, accepted.google_meet_link || 'https://meet.google.com/test');
  assert(clientConfirmHtml.includes(accepted.booking_reference), 'Client confirmation HTML contains booking reference');
  assert(clientConfirmHtml.includes(accepted.google_meet_link || ''), 'Client confirmation HTML contains Google Meet link');
  assert(clientConfirmHtml.includes('30 minutes and 10 minutes'), 'Client confirmation HTML notes meeting reminders');

  const clientDeclineHtml = buildClientDeclinedHtml(declined, 'Unavailable at requested hour');
  assert(clientDeclineHtml.includes(declined.booking_reference), 'Client decline HTML contains booking reference');
  assert(clientDeclineHtml.includes('Unavailable at requested hour'), 'Client decline HTML contains custom note');

  // ---------------------------------------------------------------------------
  // 7. SUMMARY
  // ---------------------------------------------------------------------------
  console.log('\n====================================================');
  console.log(`📊 TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('====================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Test execution failed with unhandled error:', err);
  process.exit(1);
});
