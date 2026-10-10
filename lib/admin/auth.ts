import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import crypto from 'crypto';

const COOKIE_NAME = 'ks_admin_session';

function getSessionSecret(): string {
  if (process.env.NODE_ENV === 'production') {
    const secret = process.env.ADMIN_SESSION_SECRET;
    if (!secret || secret.length < 32) {
      console.error('[AUTH CONFIG ERROR] ADMIN_SESSION_SECRET is missing or under 32 characters in production.');
      throw new Error('ADMIN_SESSION_SECRET must be at least 32 characters in production.');
    }
    return secret;
  }
  return process.env.ADMIN_SESSION_SECRET || 'kryptic-studio-secure-admin-secret-key-32chars';
}

function getAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || process.env.OWNER_EMAIL || 'admin@kryptic.studio').toLowerCase();
}

function getAdminPassword(): string {
  if (process.env.NODE_ENV === 'production') {
    const pass = process.env.ADMIN_PASSWORD;
    if (!pass) {
      console.error('[AUTH CONFIG ERROR] ADMIN_PASSWORD is missing in production.');
      throw new Error('ADMIN_PASSWORD must be configured in production.');
    }
    return pass;
  }
  return process.env.ADMIN_PASSWORD || 'KrypticStudio2025!';
}

/**
 * Creates a signed cryptographic token for the admin session.
 */
export function createAdminToken(email: string): string {
  const secret = getSessionSecret();
  const timestamp = Date.now();
  const payload = `${email}:${timestamp}`;
  const hmac = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return Buffer.from(`${payload}:${hmac}`).toString('base64');
}

/**
 * Verifies a signed session token.
 * Tokens expire after 7 days.
 */
export function verifyAdminToken(token: string): { valid: boolean; email?: string } {
  try {
    const secret = getSessionSecret();
    const decoded = Buffer.from(token, 'base64').toString('utf8');
    const parts = decoded.split(':');
    if (parts.length !== 3) return { valid: false };

    const [email, timestampStr, signature] = parts;
    const timestamp = parseInt(timestampStr, 10);
    const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days

    if (Date.now() - timestamp > maxAge) {
      return { valid: false };
    }

    const payload = `${email}:${timestampStr}`;
    const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('hex');

    if (crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig))) {
      return { valid: true, email };
    }
    return { valid: false };
  } catch {
    return { valid: false };
  }
}

/**
 * Verifies admin credentials during login.
 */
export function authenticateAdminCredentials(email: string, pass: string): boolean {
  if (process.env.NODE_ENV === 'production') {
    // Fails closed if session secret is missing or under 32 characters
    getSessionSecret();
  }
  const expectedEmail = getAdminEmail();
  const expectedPassword = getAdminPassword();

  if (email.trim().toLowerCase() !== expectedEmail) {
    return false;
  }

  // Constant-time comparison to prevent timing attacks
  const passBuf = Buffer.from(pass);
  const expBuf = Buffer.from(expectedPassword);
  if (passBuf.length !== expBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(passBuf, expBuf);
}

/**
 * Validates whether the incoming Request has a valid Admin session cookie or Authorization header.
 */
export async function verifyAdminRequest(request?: Request): Promise<boolean> {
  // 1. Check Bearer token header if present
  if (request) {
    const authHeader = request.headers.get('authorization');
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const res = verifyAdminToken(token);
      if (res.valid) return true;
    }
  }

  // 2. Check HTTP-only cookie
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(COOKIE_NAME);
    if (!sessionCookie?.value) {
      return false;
    }
    const res = verifyAdminToken(sessionCookie.value);
    return res.valid;
  } catch {
    return false;
  }
}

export { COOKIE_NAME };
