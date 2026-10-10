import { BookingRecord } from '@/types/booking';
import {
  getGoogleCalendarClient,
  isGoogleConfigured,
  getGoogleCredentials,
} from './auth';
import { escapeHtml } from '@/lib/email/resend';

export interface CalendarEventResult {
  success: boolean;
  eventId?: string;
  meetLink?: string;
  error?: string;
}

export interface BusyTimeRange {
  start: string;
  end: string;
  summary?: string;
}

export function isGoogleCalendarConfigured(): boolean {
  return isGoogleConfigured();
}

/**
 * Queries Google Calendar for events or busy slots in the given ISO time range.
 * Supports both calendar.events.list (works with calendar.events scope)
 * and calendar.freebusy.query (requires broader calendar scope).
 */
export async function getGoogleCalendarBusySlots(
  timeMin: string,
  timeMax: string
): Promise<BusyTimeRange[]> {
  const calendar = getGoogleCalendarClient();
  if (!calendar) {
    return [];
  }

  const { calendarId } = getGoogleCredentials();

  // Primary approach: calendar.events.list with singleEvents: true
  // This succeeds under https://www.googleapis.com/auth/calendar.events scope
  try {
    const response = await calendar.events.list({
      calendarId,
      timeMin,
      timeMax,
      singleEvents: true,
      orderBy: 'startTime',
      maxResults: 100,
    });

    const items = response.data.items || [];
    const busySlots: BusyTimeRange[] = [];

    for (const item of items) {
      // Ignore cancelled events and transparent (free) events
      if (item.status === 'cancelled' || item.transparency === 'transparent') {
        continue;
      }

      const start = item.start?.dateTime || item.start?.date;
      const end = item.end?.dateTime || item.end?.date;

      if (start && end) {
        busySlots.push({
          start,
          end,
          summary: item.summary || 'Busy',
        });
      }
    }

    return busySlots;
  } catch (eventsErr: any) {
    // If events.list fails, attempt fallback to freebusy.query
    try {
      const fbResponse = await calendar.freebusy.query({
        requestBody: {
          timeMin,
          timeMax,
          items: [{ id: calendarId }],
        },
      });

      const busyArray = fbResponse.data.calendars?.[calendarId]?.busy || [];
      return busyArray
        .map((b) => ({
          start: b.start || '',
          end: b.end || '',
        }))
        .filter((b) => Boolean(b.start && b.end));
    } catch (fbErr: any) {
      console.warn('Unable to query Google Calendar busy slots:', eventsErr.message || eventsErr);
      return [];
    }
  }
}

/**
 * Checks if a specific requested time range conflicts with any existing events in Google Calendar.
 */
export async function hasGoogleCalendarConflict(
  startIso: string,
  endIso: string
): Promise<boolean> {
  const busySlots = await getGoogleCalendarBusySlots(startIso, endIso);
  const reqStart = new Date(startIso).getTime();
  const reqEnd = new Date(endIso).getTime();

  for (const slot of busySlots) {
    const busyStart = new Date(slot.start).getTime();
    const busyEnd = new Date(slot.end).getTime();

    // Overlap condition: reqStart < busyEnd && reqEnd > busyStart
    if (reqStart < busyEnd && reqEnd > busyStart) {
      return true;
    }
  }

  return false;
}

/**
 * Creates a genuine Google Calendar event with Google Meet conference generation
 * and owner popup notifications configured at 30 min and 10 min prior to the session.
 *
 * NOTE: Never invents fake Meet links or mock IDs. If Google credentials are not configured
 * or event insertion fails, honestly returns success: false with the specific error.
 */
export function buildCalendarEventPayload(booking: BookingRecord): { summary: string; description: string } {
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

export async function createGoogleCalendarEvent(
  booking: BookingRecord
): Promise<CalendarEventResult> {
  const calendar = getGoogleCalendarClient();
  const { calendarId } = getGoogleCredentials();

  if (!calendar) {
    return {
      success: false,
      error: 'Google Calendar API credentials are not configured in environment (.env.local).',
    };
  }

  try {
    const { summary, description } = buildCalendarEventPayload(booking);

    const requestBody = {
      summary,
      description,
      start: {
        dateTime: booking.start_time,
        timeZone: booking.timezone || 'UTC',
      },
      end: {
        dateTime: booking.end_time,
        timeZone: booking.timezone || 'UTC',
      },
      attendees: [
        { email: booking.client_email, displayName: booking.client_name },
      ],
      // Request authentic Google Meet conference creation
      conferenceData: {
        createRequest: {
          requestId: `kryptic-${booking.booking_reference}-${Date.now()}`,
          conferenceSolutionKey: {
            type: 'hangoutsMeet',
          },
        },
      },
      // Configure popup alerts for studio owner 30m and 10m before call
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'popup', minutes: 30 },
          { method: 'popup', minutes: 10 },
        ],
      },
    };

    const response = await calendar.events.insert({
      calendarId,
      requestBody,
      conferenceDataVersion: 1,
      sendUpdates: 'all', // Dispatches automated Google Calendar email invite to client
    });

    const createdEvent = response.data;
    if (!createdEvent.id) {
      return {
        success: false,
        error: 'Google Calendar API did not return an event ID.',
      };
    }

    // Extract genuine Google Meet video conference link
    const meetLink =
      createdEvent.hangoutLink ||
      createdEvent.conferenceData?.entryPoints?.find((ep) => ep.entryPointType === 'video')?.uri ||
      undefined;

    return {
      success: true,
      eventId: createdEvent.id,
      meetLink,
    };
  } catch (err: any) {
    const errorMsg = err.response?.data?.error?.message || err.message || 'Google Calendar event creation failed';
    console.error('Google Calendar event creation error:', errorMsg);
    return {
      success: false,
      error: errorMsg,
    };
  }
}
