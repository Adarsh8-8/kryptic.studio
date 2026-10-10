import {
  BookingRecord,
  BookingStatus,
  CreateBookingInput,
  DurationOption,
} from '@/types/booking';
import {
  getSupabaseServerClient,
  memoryBookingStore,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import {
  sendOwnerBookingNotification,
  sendClientBookingConfirmed,
  sendClientBookingDeclined,
} from '@/lib/email';
import {
  createGoogleCalendarEvent,
  hasGoogleCalendarConflict,
} from '@/lib/google/calendar';

export function calculateEndTime(startIso: string, durationMinutes: number): string {
  const startDate = new Date(startIso);
  const endDate = new Date(startDate.getTime() + durationMinutes * 60 * 1000);
  return endDate.toISOString();
}

export function generateBookingReference(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `KS-${num}`;
}

export interface ConflictCheckResult {
  hasConflict: boolean;
  reason?: 'database_confirmed' | 'google_calendar_busy' | 'past_time';
  message?: string;
}

/**
 * Checks for conflicts with both confirmed bookings in the database
 * and busy intervals in Google Calendar.
 */
export async function checkBookingConflict(
  startIso: string,
  endIso: string,
  excludeBookingId?: string
): Promise<ConflictCheckResult> {
  const reqStart = new Date(startIso).getTime();
  const reqEnd = new Date(endIso).getTime();

  // 1. Check if requested time is in the past
  if (reqStart < Date.now()) {
    return {
      hasConflict: true,
      reason: 'past_time',
      message: 'The requested appointment time is in the past.',
    };
  }

  // 2. Check Database for overlapping confirmed meetings
  const supabase = getSupabaseServerClient();
  if (supabase) {
    let query = supabase
      .from('bookings')
      .select('id, start_time, end_time, status')
      .in('status', ['confirmed', 'accepted'])
      .lt('start_time', endIso)
      .gt('end_time', startIso);

    if (excludeBookingId) {
      query = query.neq('id', excludeBookingId);
    }

    const { data: conflicts, error } = await query;
    if (error) {
      console.error('Error checking DB conflicts:', error);
    } else if (conflicts && conflicts.length > 0) {
      return {
        hasConflict: true,
        reason: 'database_confirmed',
        message: 'This time slot is already reserved for a confirmed session.',
      };
    }
  } else {
    // Memory store fallback check
    const existingConfirmed = memoryBookingStore
      .list()
      .filter((b) => b.status === 'confirmed' || b.status === 'accepted');
    for (const b of existingConfirmed) {
      if (excludeBookingId && b.id === excludeBookingId) continue;
      const bStart = new Date(b.start_time).getTime();
      const bEnd = new Date(b.end_time).getTime();
      if (reqStart < bEnd && reqEnd > bStart) {
        return {
          hasConflict: true,
          reason: 'database_confirmed',
          message: 'This time slot is already reserved for a confirmed session.',
        };
      }
    }
  }

  // 3. Check Google Calendar FreeBusy
  const hasGcalBusy = await hasGoogleCalendarConflict(startIso, endIso);
  if (hasGcalBusy) {
    return {
      hasConflict: true,
      reason: 'google_calendar_busy',
      message: 'The studio lead is busy during this time according to Google Calendar.',
    };
  }

  return { hasConflict: false };
}

function stripHeaderCrLf(val: string): string {
  return val.replace(/[\r\n]+/g, ' ').trim();
}

/**
 * Validates the visitor's booking request input.
 */
export function validateBookingInput(input: CreateBookingInput): { isValid: boolean; error?: string } {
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

  const validDurations: DurationOption[] = [10, 15, 20, 30, 45, 60];
  if (!validDurations.includes(input.duration_minutes as DurationOption)) {
    return { isValid: false, error: 'Invalid duration. Options: 10, 15, 20, 30, 45, or 60 minutes.' };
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

/**
 * Creates and stores a new pending booking request,
 * and notifies the owner via Resend email.
 */
export async function createBookingRequest(input: CreateBookingInput): Promise<BookingRecord> {
  const validation = validateBookingInput(input);
  if (!validation.isValid) {
    throw new Error(validation.error);
  }

  const endTimeIso = calculateEndTime(input.start_time, input.duration_minutes);

  // Check conflicts before creating
  const conflict = await checkBookingConflict(input.start_time, endTimeIso);
  if (conflict.hasConflict) {
    throw new Error(conflict.message || 'The requested slot conflicts with an existing appointment.');
  }

  const bookingReference = generateBookingReference();
  const now = new Date().toISOString();

  const newBooking: BookingRecord = {
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `b-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
    booking_reference: bookingReference,
    client_name: stripHeaderCrLf(input.client_name),
    client_email: stripHeaderCrLf(input.client_email).toLowerCase(),
    client_company: input.client_company ? stripHeaderCrLf(input.client_company) : null,
    purpose: input.purpose.trim(),
    duration_minutes: input.duration_minutes,
    start_time: new Date(input.start_time).toISOString(),
    end_time: endTimeIso,
    timezone: input.timezone || 'UTC',
    status: 'pending',
    created_at: now,
    updated_at: now,
  };

  const supabase = getSupabaseServerClient();
  let savedBooking: BookingRecord;

  if (supabase) {
    const { data, error } = await supabase
      .from('bookings')
      .insert([newBooking])
      .select()
      .single();

    if (error) {
      console.error('Supabase insert error:', error);
      throw new Error(`Failed to save booking request: ${error.message}`);
    }
    savedBooking = data as BookingRecord;
  } else {
    savedBooking = memoryBookingStore.save(newBooking);
  }

  // Send owner notification email
  try {
    const emailResult = await sendOwnerBookingNotification(savedBooking);
    if (emailResult.success) {
      if (supabase) {
        await supabase
          .from('bookings')
          .update({ owner_notified_at: new Date().toISOString() })
          .eq('id', savedBooking.id);
      } else {
        memoryBookingStore.update(savedBooking.id, { owner_notified_at: new Date().toISOString() });
      }
    }
  } catch (err) {
    console.error('Non-blocking: Failed to send owner notification email:', err);
  }

  return savedBooking;
}

/**
 * Accepts a booking request (Idempotent):
 * 1. Checks time availability (conflict checks)
 * 2. Creates Google Calendar event with Google Meet link & 30m/10m owner reminders
 * 3. Updates booking status to 'confirmed'
 * 4. Sends client confirmation email with Meet link and details
 */
export async function acceptBookingRequest(
  bookingId: string,
  adminNotes?: string
): Promise<BookingRecord> {
  const booking = await getBookingById(bookingId);
  if (!booking) {
    throw new Error('Booking not found');
  }

  // Idempotency: if already confirmed or accepted, do not recreate calendar event or resend email
  if (booking.status === 'confirmed' || booking.status === 'accepted') {
    return booking;
  }

  // 1. Verify that requested time is still available (re-check conflict)
  const conflict = await checkBookingConflict(booking.start_time, booking.end_time, booking.id);
  if (conflict.hasConflict) {
    throw new Error(`Cannot accept booking: ${conflict.message}`);
  }

  // 2. Create Google Calendar event + Google Meet link with 30min & 10min popup reminders
  const calendarResult = await createGoogleCalendarEvent(booking);
  if (!calendarResult.success || !calendarResult.eventId) {
    throw new Error(
      `Google Calendar scheduling failed: ${calendarResult.error || 'Failed to create calendar event'}. Booking status remains ${booking.status}.`
    );
  }

  // 3. Update database status to 'confirmed' with genuine event ID and Meet URL
  const updateData: Partial<BookingRecord> = {
    status: 'confirmed',
    google_calendar_event_id: calendarResult.eventId,
    google_meet_link: calendarResult.meetLink || null,
    notes: adminNotes || booking.notes,
    updated_at: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient();
  let updatedBooking: BookingRecord;

  if (supabase) {
    const { data, error } = await supabase
      .from('bookings')
      .update(updateData)
      .eq('id', booking.id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update booking status to confirmed: ${error.message}`);
    }
    updatedBooking = data as BookingRecord;
  } else {
    const updated = memoryBookingStore.update(booking.id, updateData);
    if (!updated) throw new Error('Booking could not be updated in memory store');
    updatedBooking = updated;
  }

  // 4. Send client acceptance email containing Meet link & instructions
  try {
    const emailResult = await sendClientBookingConfirmed(updatedBooking, calendarResult.meetLink);
    if (emailResult.success && emailResult.messageId) {
      if (supabase) {
        await supabase
          .from('bookings')
          .update({ client_notified_at: new Date().toISOString() })
          .eq('id', updatedBooking.id);
      } else {
        memoryBookingStore.update(updatedBooking.id, { client_notified_at: new Date().toISOString() });
      }
    } else {
      console.warn(
        `Client confirmation email was not delivered for booking ${updatedBooking.booking_reference}:`,
        emailResult.error || 'Unknown error'
      );
    }
  } catch (err) {
    console.error('Non-blocking: Failed to send client acceptance email:', err);
  }

  return updatedBooking;
}

/**
 * Declines a booking request (Idempotent):
 * 1. Updates status to 'declined'
 * 2. Sends polite client decline email
 */
export async function declineBookingRequest(
  bookingId: string,
  reason?: string
): Promise<BookingRecord> {
  const booking = await getBookingById(bookingId);
  if (!booking) {
    throw new Error('Booking not found');
  }

  // Idempotency: if already declined, return existing record
  if (booking.status === 'declined') {
    return booking;
  }

  const updateData: Partial<BookingRecord> = {
    status: 'declined',
    decline_reason: reason || null,
    updated_at: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient();
  let updatedBooking: BookingRecord;

  if (supabase) {
    const { data, error } = await supabase
      .from('bookings')
      .update(updateData)
      .eq('id', booking.id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update booking status to declined: ${error.message}`);
    }
    updatedBooking = data as BookingRecord;
  } else {
    const updated = memoryBookingStore.update(booking.id, updateData);
    if (!updated) throw new Error('Booking could not be updated in memory store');
    updatedBooking = updated;
  }

  // Send client decline email
  try {
    const emailResult = await sendClientBookingDeclined(updatedBooking, reason);
    if (emailResult.success && emailResult.messageId) {
      if (supabase) {
        await supabase
          .from('bookings')
          .update({ client_notified_at: new Date().toISOString() })
          .eq('id', updatedBooking.id);
      } else {
        memoryBookingStore.update(updatedBooking.id, { client_notified_at: new Date().toISOString() });
      }
    } else {
      console.warn(
        `Client decline email was not delivered for booking ${updatedBooking.booking_reference}:`,
        emailResult.error || 'Unknown error'
      );
    }
  } catch (err) {
    console.error('Non-blocking: Failed to send client decline email:', err);
  }

  return updatedBooking;
}

/**
 * Fetches a booking record by ID or booking reference.
 */
export async function getBookingById(idOrReference: string): Promise<BookingRecord | null> {
  const supabase = getSupabaseServerClient();

  if (supabase) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrReference);
    const query = supabase.from('bookings').select('*');
    const { data, error } = isUuid
      ? await query.eq('id', idOrReference).maybeSingle()
      : await query.eq('booking_reference', idOrReference).maybeSingle();

    if (error) {
      console.error('Error fetching booking:', error);
      return null;
    }
    return (data as BookingRecord) || null;
  }

  return memoryBookingStore.get(idOrReference) || null;
}

/**
 * Lists bookings, optionally filtered by status.
 */
export async function listBookings(status?: BookingStatus | 'all'): Promise<BookingRecord[]> {
  const supabase = getSupabaseServerClient();

  if (supabase) {
    let query = supabase.from('bookings').select('*').order('created_at', { ascending: false });
    if (status && status !== 'all') {
      query = query.eq('status', status);
    }
    const { data, error } = await query;
    if (error) {
      console.error('Error listing bookings:', error);
      return [];
    }
    return (data as BookingRecord[]) || [];
  }

  return memoryBookingStore.list(status);
}
