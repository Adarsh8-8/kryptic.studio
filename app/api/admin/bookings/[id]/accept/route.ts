import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin/auth';
import { acceptBookingRequest } from '@/lib/bookings/service';
import {
  verifySameOrigin,
  csrfForbiddenResponse,
} from '@/lib/security/csrf';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return csrfForbiddenResponse();
  }

  const isAuthed = await verifyAdminRequest(request);
  if (!isAuthed) {
    return NextResponse.json({ success: false, error: 'Unauthorized admin access.' }, { status: 401 });
  }

  const { id } = await params;
  if (!id) {
    return NextResponse.json({ success: false, error: 'Booking ID is required.' }, { status: 400 });
  }

  try {
    let body: any = {};
    try {
      body = await request.json();
    } catch {
      // body optional
    }

    const updatedBooking = await acceptBookingRequest(id, body.notes);

    const meetAttached = Boolean(updatedBooking.google_meet_link);
    const message = `Booking accepted and scheduled on Google Calendar${meetAttached ? ' with Google Meet' : ''}. Client confirmation email sent.`;

    return NextResponse.json({
      success: true,
      booking: updatedBooking,
      message,
    });
  } catch (err: any) {
    console.error(`Error accepting booking ${id}:`, err);
    return NextResponse.json(
      {
        success: false,
        error: err.message || 'Failed to accept booking request',
      },
      { status: 400 }
    );
  }
}
