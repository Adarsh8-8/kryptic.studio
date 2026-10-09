import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin/auth';
import { listBookings } from '@/lib/bookings/service';
import { BookingStatus } from '@/types/booking';

export async function GET(request: NextRequest) {
  const isAuthed = await verifyAdminRequest(request);
  if (!isAuthed) {
    return NextResponse.json({ success: false, error: 'Unauthorized admin access.' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const statusParam = (searchParams.get('status') || 'all') as BookingStatus | 'all';

    const bookings = await listBookings(statusParam);

    return NextResponse.json({
      success: true,
      bookings,
      counts: {
        all: (await listBookings('all')).length,
        pending: (await listBookings('pending')).length,
        confirmed: (await listBookings('confirmed')).length,
        declined: (await listBookings('declined')).length,
      },
    });
  } catch (err: any) {
    console.error('Error listing admin bookings:', err);
    return NextResponse.json({ success: false, error: err.message || 'Failed to list bookings' }, { status: 500 });
  }
}
