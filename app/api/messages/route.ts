import { NextRequest, NextResponse } from 'next/server';
import { createContactMessage } from '@/lib/messages/service';
import {
  getClientIp,
  checkRateLimit,
  rateLimitExceededResponse,
} from '@/lib/security/rateLimit';
import { verifySameOrigin, csrfForbiddenResponse } from '@/lib/security/csrf';
import { sendAdminContactMessageNotification } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    // 1. CSRF Verification
    if (!verifySameOrigin(request)) {
      return csrfForbiddenResponse();
    }

    // 2. Per-IP Rate Limiting (5 requests per hour, fail-open if header missing)
    const clientIp = getClientIp(request);
    if (clientIp) {
      const ipLimit = checkRateLimit(`contact_msg_ip:${clientIp}`, 5, 60 * 60);
      if (!ipLimit.allowed) {
        return rateLimitExceededResponse(ipLimit.retryAfterSeconds);
      }
    } else {
      console.warn('[Security] Client IP header missing; skipping per-IP rate limit on contact message (fail-open).');
    }

    // 3. Body Parsing & Unexpected Field Rejection
    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON request payload.' },
        { status: 400 }
      );
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, error: 'Request body must be a JSON object.' },
        { status: 400 }
      );
    }

    const allowedKeys = new Set(['email', 'message', 'honeypot', 'hp_field']);
    const extraKeys = Object.keys(body).filter((key) => !allowedKeys.has(key));
    if (extraKeys.length > 0) {
      return NextResponse.json(
        { success: false, error: `Unexpected fields in request payload: ${extraKeys.join(', ')}` },
        { status: 400 }
      );
    }

    // 4. Honeypot Check (Silent Success / Fake Success)
    const rawHoneypot = (body.honeypot || body.hp_field) as unknown;
    if (typeof rawHoneypot === 'string' && rawHoneypot.trim().length > 0) {
      return NextResponse.json({
        success: true,
        message: "Message sent, we'll reply to your email",
      });
    }

    // 5. Input Sanitization & Validation
    const rawEmail = typeof body.email === 'string' ? body.email : '';
    const rawMessage = typeof body.message === 'string' ? body.message : '';

    // Strip CR/LF from email and trim
    const email = rawEmail.replace(/[\r\n]/g, '').trim();
    const message = rawMessage.trim();

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email address is required.' },
        { status: 400 }
      );
    }

    if (email.length > 254) {
      return NextResponse.json(
        { success: false, error: 'Email address exceeds maximum length of 254 characters.' },
        { status: 400 }
      );
    }

    // Simple robust email check: exactly one '@', no spaces, valid local and domain parts
    const atCount = (email.match(/@/g) || []).length;
    if (atCount !== 1 || /\s/.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    const [localPart, domainPart] = email.split('@');
    if (!localPart || !domainPart || !domainPart.includes('.')) {
      return NextResponse.json(
        { success: false, error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    // 6. Per-Email Rate Limiting (3 submissions per hour)
    const normalizedEmail = email.toLowerCase();
    const emailLimit = checkRateLimit(`contact_msg_email:${normalizedEmail}`, 3, 60 * 60);
    if (!emailLimit.allowed) {
      return rateLimitExceededResponse(emailLimit.retryAfterSeconds);
    }

    // 7. Message Length Validation (5 to 2,000 characters)
    if (message.length < 5) {
      return NextResponse.json(
        { success: false, error: 'Message must be at least 5 characters long.' },
        { status: 400 }
      );
    }

    if (message.length > 2000) {
      return NextResponse.json(
        { success: false, error: 'Message cannot exceed 2,000 characters.' },
        { status: 400 }
      );
    }

    // 8. Storage (Supabase service role or in-memory fallback)
    const saved = await createContactMessage({
      email,
      message,
    });

    // 9. Optional Email Notification to Admin (non-blocking failure)
    try {
      await sendAdminContactMessageNotification(email, message);
    } catch (emailErr) {
      console.warn('[Messages Route] Email notification failed (non-critical):', emailErr);
    }

    return NextResponse.json({
      success: true,
      id: saved.id,
      message: "Message sent, we'll reply to your email",
    });
  } catch (err: unknown) {
    console.error('[Messages Route] Unexpected error:', err);
    return NextResponse.json(
      { success: false, error: 'Internal server error processing contact message.' },
      { status: 500 }
    );
  }
}
