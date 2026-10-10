import { NextRequest, NextResponse } from 'next/server';
import { createBookingRequest } from '@/lib/bookings/service';
import { getGoogleCalendarBusySlots } from '@/lib/google/calendar';
import { getSupabaseServerClient, memoryBookingStore } from '@/lib/supabase/server';
import { CreateBookingInput } from '@/types/booking';
import {
  getClientIp,
  checkRateLimit,
  rateLimitExceededResponse,
} from '@/lib/security/rateLimit';

export async function POST(request: NextRequest) {
  try {
    const clientIp = getClientIp(request);
    if (clientIp) {
      // 10 submissions per hour per IP
      const rateCheck = checkRateLimit(`booking_submission:${clientIp}`, 10, 60 * 60);
      if (!rateCheck.allowed) {
        return rateLimitExceededResponse(rateCheck.retryAfterSeconds);
      }
    } else {
      console.warn('[Security] Client IP header missing; skipping per-IP rate limit on booking submission (fail-open).');
    }

    const body = await request.json();

    // Per-email rate limit: 3 booking attempts per 10 minutes (lowercased, trimmed)
    const rawEmail = typeof body.client_email === 'string' ? body.client_email.trim().toLowerCase() : '';
    if (rawEmail) {
      const emailRateCheck = checkRateLimit(`booking_email:${rawEmail}`, 3, 10 * 60);
      if (!emailRateCheck.allowed) {
        return rateLimitExceededResponse(emailRateCheck.retryAfterSeconds);
      }
    }

    const input: CreateBookingInput = {
      client_name: body.client_name,
      client_email: body.client_email,
      client_company: body.client_company,
      purpose: body.purpose,
      duration_minutes: Number(body.duration_minutes) as any,
      start_time: body.start_time,
      timezone: body.timezone || 'UTC',
    };

    const booking = await createBookingRequest(input);

    return NextResponse.json(
      {
        success: true,
        booking: {
          id: booking.id,
          booking_reference: booking.booking_reference,
          client_name: booking.client_name,
          client_email: booking.client_email,
          duration_minutes: booking.duration_minutes,
          start_time: booking.start_time,
          end_time: booking.end_time,
          timezone: booking.timezone,
          status: booking.status,
          created_at: booking.created_at,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error creating booking request:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to submit booking request',
      },
      { status: 400 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get('date'); // YYYY-MM-DD

    if (!dateParam) {
      return NextResponse.json({ success: false, error: 'Query parameter "date" (YYYY-MM-DD) is required.' }, { status: 400 });
    }

    const startOfDay = new Date(`${dateParam}T00:00:00.000Z`).toISOString();
    const endOfDay = new Date(`${dateParam}T23:59:59.999Z`).toISOString();

    // 1. Fetch confirmed bookings for this day
    const supabase = getSupabaseServerClient();
    let confirmedRanges: { start: string; end: string }[] = [];

    if (supabase) {
      const { data } = await supabase
        .from('bookings')
        .select('start_time, end_time')
        .in('status', ['confirmed', 'accepted'])
        .gte('start_time', startOfDay)
        .lte('start_time', endOfDay);

      if (data) {
        confirmedRanges = data.map((d) => ({ start: d.start_time, end: d.end_time }));
      }
    } else {
      const memoryConfirmed = memoryBookingStore
        .list()
        .filter(
          (b) =>
            (b.status === 'confirmed' || b.status === 'accepted') &&
            b.start_time >= startOfDay &&
            b.start_time <= endOfDay
        );
      confirmedRanges = memoryConfirmed.map((b) => ({ start: b.start_time, end: b.end_time }));
    }

    // 2. Fetch Google Calendar busy slots for this day
    const gcalBusy = await getGoogleCalendarBusySlots(startOfDay, endOfDay);

    return NextResponse.json({
      success: true,
      date: dateParam,
      busySlots: [...confirmedRanges, ...gcalBusy],
    });
  } catch (error: any) {
    console.error('Error fetching availability:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to check availability' },
      { status: 500 }
    );
  }
}
