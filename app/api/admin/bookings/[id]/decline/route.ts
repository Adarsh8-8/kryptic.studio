import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin/auth';
import { declineBookingRequest } from '@/lib/bookings/service';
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

    const updatedBooking = await declineBookingRequest(id, body.reason);

    return NextResponse.json({
      success: true,
      booking: updatedBooking,
      message: 'Booking declined and decline notification email delivered.',
    });
  } catch (err: any) {
    console.error(`Error declining booking ${id}:`, err);
    return NextResponse.json(
      {
        success: false,
        error: err.message || 'Failed to decline booking request',
      },
      { status: 400 }
    );
  }
}
