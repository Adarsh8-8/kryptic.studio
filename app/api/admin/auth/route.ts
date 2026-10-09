import { NextRequest, NextResponse } from 'next/server';
import {
  authenticateAdminCredentials,
  createAdminToken,
  verifyAdminRequest,
  COOKIE_NAME,
} from '@/lib/admin/auth';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ success: false, error: 'Email and password are required.' }, { status: 400 });
    }

    const isValid = authenticateAdminCredentials(email, password);
    if (!isValid) {
      return NextResponse.json({ success: false, error: 'Invalid admin credentials.' }, { status: 401 });
    }

    const token = createAdminToken(email.toLowerCase());
    const cookieStore = await cookies();

    cookieStore.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return NextResponse.json({
      success: true,
      email: email.toLowerCase(),
      token, // Also return token for clients sending Authorization header
    });
  } catch (err: any) {
    console.error('Admin login error:', err);
    return NextResponse.json({ success: false, error: 'Authentication failed.' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const isAuthed = await verifyAdminRequest(request);
  return NextResponse.json({ authenticated: isAuthed });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
  return NextResponse.json({ success: true, message: 'Logged out successfully.' });
}
