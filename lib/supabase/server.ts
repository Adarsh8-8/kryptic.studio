import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { BookingRecord } from '@/types/booking';

let serverClient: SupabaseClient | null = null;

// Memory storage fallback when Supabase is not configured yet,
// ensuring the site remains fully testable without crashing.
const memoryStore: Map<string, BookingRecord> = new Map();

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return Boolean(url && serviceKey && !url.includes('placeholder') && !url.includes('your-project'));
}

/**
 * Returns the server-side Supabase client with administrative service privileges.
 * Strictly uses the server-only SUPABASE_SERVICE_ROLE_KEY.
 * Never uses or falls back to public browser keys for server-side mutations.
 */
export function getSupabaseServerClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey || !isSupabaseConfigured()) {
    return null;
  }

  if (!serverClient) {
    serverClient = createClient(url, serviceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  return serverClient;
}

export const memoryBookingStore = {
  get: (idOrRef: string): BookingRecord | undefined => {
    for (const record of memoryStore.values()) {
      if (record.id === idOrRef || record.booking_reference === idOrRef) {
        return record;
      }
    }
    return undefined;
  },
  list: (status?: string): BookingRecord[] => {
    const list = Array.from(memoryStore.values());
    if (status && status !== 'all') {
      return list.filter((b) => b.status === status);
    }
    return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },
  save: (record: BookingRecord): BookingRecord => {
    memoryStore.set(record.id, record);
    return record;
  },
  update: (id: string, updates: Partial<BookingRecord>): BookingRecord | undefined => {
    const existing = memoryStore.get(id);
    if (!existing) return undefined;
    const updated = {
      ...existing,
      ...updates,
      updated_at: new Date().toISOString(),
    };
    memoryStore.set(id, updated);
    return updated;
  },
};
