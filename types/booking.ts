export type BookingStatus = 'pending' | 'confirmed' | 'accepted' | 'declined' | 'cancelled';

export type DurationOption = 10 | 15 | 20 | 30 | 45 | 60;

export interface BookingRecord {
  id: string;
  booking_reference: string;
  client_name: string;
  client_email: string;
  client_company?: string | null;
  purpose: string;
  duration_minutes: DurationOption;
  start_time: string; // ISO 8601 string
  end_time: string;   // ISO 8601 string
  timezone: string;
  status: BookingStatus;
  google_calendar_event_id?: string | null;
  google_meet_link?: string | null;
  notes?: string | null;
  decline_reason?: string | null;
  owner_notified_at?: string | null;
  client_notified_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateBookingInput {
  client_name: string;
  client_email: string;
  client_company?: string;
  purpose: string;
  duration_minutes: DurationOption;
  start_time: string; // ISO 8601 string
  timezone: string;
}

export interface BookingResponse {
  success: boolean;
  booking?: BookingRecord;
  error?: string;
  details?: Record<string, any>;
}

export interface SlotAvailability {
  start_time: string;
  end_time: string;
  available: boolean;
  reason?: 'database_confirmed' | 'google_calendar_busy' | 'past';
}
