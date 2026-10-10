import { NextResponse } from 'next/server';

/**
 * CSRF Protection: Verifies that the Origin or Referer header matches the Host header
 * on state-changing requests.
 */
export function verifySameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host') || request.headers.get('x-forwarded-host');

  if (!host) {
    return false;
  }

  const normalize = (h: string) => h.toLowerCase().trim();
  const currentHost = normalize(host);

  if (origin) {
    try {
      const originUrl = new URL(origin);
      if (normalize(originUrl.host) === currentHost) return true;
      if (normalize(originUrl.hostname) === currentHost.split(':')[0]) return true;
      return false;
    } catch {
      return false;
    }
  }

  const referer = request.headers.get('referer');
  if (referer) {
    try {
      const refererUrl = new URL(referer);
      if (normalize(refererUrl.host) === currentHost) return true;
      if (normalize(refererUrl.hostname) === currentHost.split(':')[0]) return true;
      return false;
    } catch {
      return false;
    }
  }

  // Allow non-browser tests/calls in test environment
  if (process.env.NODE_ENV === 'test') {
    return true;
  }

  return false;
}

export function csrfForbiddenResponse(): NextResponse {
  return NextResponse.json(
    { success: false, error: 'Forbidden: Cross-origin request rejected.' },
    { status: 403 }
  );
}
