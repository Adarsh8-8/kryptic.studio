import {
  getSupabaseServerClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';

export type MessageStatus = 'new' | 'read' | 'replied';

export interface ContactMessage {
  id: string;
  email: string;
  message: string;
  status: MessageStatus;
  created_at: string;
}

export interface CreateMessageInput {
  email: string;
  message: string;
}

// In-memory fallback store when Supabase is not configured or during local testing
const memoryMessages: Map<string, ContactMessage> = new Map();

export const memoryMessageStore = {
  get: (id: string): ContactMessage | undefined => {
    return memoryMessages.get(id);
  },
  list: (status?: string): ContactMessage[] => {
    const list = Array.from(memoryMessages.values());
    if (status && status !== 'all') {
      return list.filter((m) => m.status === status);
    }
    return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },
  save: (record: ContactMessage): ContactMessage => {
    memoryMessages.set(record.id, record);
    return record;
  },
  updateStatus: (id: string, status: MessageStatus): ContactMessage | undefined => {
    const existing = memoryMessages.get(id);
    if (!existing) return undefined;
    const updated: ContactMessage = {
      ...existing,
      status,
    };
    memoryMessages.set(id, updated);
    return updated;
  },
  clear: () => {
    memoryMessages.clear();
  },
};

/**
 * Creates and persists a new contact message.
 * Strictly uses the server-side Supabase client with SUPABASE_SERVICE_ROLE_KEY.
 * Never uses the public anon key.
 * Falls back to in-memory store when Supabase is unconfigured or table is pending.
 */
export async function createContactMessage(input: CreateMessageInput): Promise<ContactMessage> {
  const now = new Date().toISOString();
  const id = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `msg_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

  const fallbackRecord: ContactMessage = {
    id,
    email: input.email,
    message: input.message,
    status: 'new',
    created_at: now,
  };

  const supabase = getSupabaseServerClient();
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('contact_messages')
        .insert([
          {
            email: input.email,
            message: input.message,
            status: 'new',
          },
        ])
        .select()
        .single();

      if (error) {
        console.warn('[Messages Store] Supabase insert warning, falling back to memory store:', error.message);
        return memoryMessageStore.save(fallbackRecord);
      }

      return data as ContactMessage;
    } catch (err) {
      console.warn('[Messages Store] Supabase client exception, falling back to memory store:', err);
      return memoryMessageStore.save(fallbackRecord);
    }
  }

  return memoryMessageStore.save(fallbackRecord);
}

/**
 * Lists all contact messages with optional status filter.
 * Strictly uses the server-side Supabase client with service role key.
 */
export async function listContactMessages(status?: string): Promise<ContactMessage[]> {
  const supabase = getSupabaseServerClient();
  if (isSupabaseConfigured() && supabase) {
    try {
      let query = supabase
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false });

      if (status && status !== 'all') {
        query = query.eq('status', status);
      }

      const { data, error } = await query;
      if (error) {
        console.warn('[Messages Store] Supabase list warning, falling back to memory store:', error.message);
        return memoryMessageStore.list(status);
      }

      return (data || []) as ContactMessage[];
    } catch (err) {
      console.warn('[Messages Store] Supabase list exception, falling back to memory store:', err);
      return memoryMessageStore.list(status);
    }
  }

  return memoryMessageStore.list(status);
}

/**
 * Updates message status ('new', 'read', 'replied').
 * Strictly uses the server-side Supabase client with service role key.
 */
export async function updateContactMessageStatus(
  id: string,
  status: MessageStatus
): Promise<ContactMessage | null> {
  const supabase = getSupabaseServerClient();
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('contact_messages')
        .update({ status })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.warn('[Messages Store] Supabase update warning, falling back to memory store:', error.message);
        return memoryMessageStore.updateStatus(id, status) || null;
      }

      return data as ContactMessage;
    } catch (err) {
      console.warn('[Messages Store] Supabase update exception, falling back to memory store:', err);
      return memoryMessageStore.updateStatus(id, status) || null;
    }
  }

  return memoryMessageStore.updateStatus(id, status) || null;
}
