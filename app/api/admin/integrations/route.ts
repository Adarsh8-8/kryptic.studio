import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin/auth';
import { isGoogleConfigured, getGoogleCredentials } from '@/lib/google/auth';
import { isSupabaseConfigured } from '@/lib/supabase/server';
import { getEmailProviderStatus } from '@/lib/email';

export async function GET(request: NextRequest) {
  const isAuthed = await verifyAdminRequest(request);
  if (!isAuthed) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized admin access.' },
      { status: 401 }
    );
  }

  const googleReady = isGoogleConfigured();
  const { calendarId } = getGoogleCredentials();
  const emailStatus = getEmailProviderStatus();
  const supabaseReady = isSupabaseConfigured();

  return NextResponse.json({
    success: true,
    integrations: {
      googleCalendar: {
        configured: googleReady,
        calendarId,
      },
      gmail: {
        configured: emailStatus.isGmailActive,
        sender: emailStatus.ownerEmail,
      },
      emailProvider: {
        active: emailStatus.activeProvider,
        isGmailActive: emailStatus.isGmailActive,
        isResendActive: emailStatus.isResendActive,
      },
      supabase: {
        configured: supabaseReady,
        storageMode: supabaseReady ? 'database' : 'memory_fallback',
      },
    },
  });
}
