import { NextRequest, NextResponse } from 'next/server';
import {
  authenticateAdminCredentials,
  createAdminToken,
  verifyAdminRequest,
  COOKIE_NAME,
} from '@/lib/admin/auth';
import { cookies } from 'next/headers';
import {
  getClientIp,
  checkRateLimit,
  rateLimitExceededResponse,
} from '@/lib/security/rateLimit';
import {
  verifySameOrigin,
  csrfForbiddenResponse,
} from '@/lib/security/csrf';

export async function POST(request: NextRequest) {
  try {
    if (!verifySameOrigin(request)) {
      return csrfForbiddenResponse();
    }

    const clientIp = getClientIp(request);
    if (clientIp) {
      // 5 attempts per 15 minutes per IP
      const rateCheck = checkRateLimit(`admin_auth:${clientIp}`, 5, 15 * 60);
      if (!rateCheck.allowed) {
        return rateLimitExceededResponse(rateCheck.retryAfterSeconds);
      }
    } else {
      console.warn('[Security] Client IP header missing; skipping per-IP rate limit on admin auth (fail-open).');
    }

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
      sameSite: 'strict',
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
