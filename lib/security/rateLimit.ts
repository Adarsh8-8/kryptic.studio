/**
 * In-Memory Rate Limiter (Best-Effort)
 *
 * NOTE: This rate limiter stores token windows in Node process memory.
 * In a serverless deployment (such as Vercel, AWS Lambda, or Cloudflare Pages),
 * state is isolated per cold-start instance and will not be shared across
 * concurrent lambdas. This implementation serves as an effective local,
 * single-instance, and baseline flood-protection mechanism.
 */

import { NextRequest, NextResponse } from 'next/server';

interface RateLimitRecord {
  timestamps: number[];
}

const rateLimitStore = new Map<string, RateLimitRecord>();

// Periodic cleanup of expired records every 5 minutes to prevent memory leak
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
let lastCleanup = Date.now();

function cleanupExpired(windowMs: number) {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;

  const cutoff = now - windowMs;
  for (const [key, record] of rateLimitStore.entries()) {
    record.timestamps = record.timestamps.filter((t) => t > cutoff);
    if (record.timestamps.length === 0) {
      rateLimitStore.delete(key);
    }
  }
}

/**
 * Extracts client IP from request headers safely.
 *
 * Header Priority & Spoofing Considerations:
 * 1. x-forwarded-for: Standard proxy header (comma-separated list of IPs).
 *    Leftmost IP is the original client, BUT can be spoofed if an upstream edge
 *    proxy does not overwrite/sanitize it.
 * 2. x-real-ip: Often set reliably by Nginx/Vercel reverse proxies.
 * 3. Fallback: '127.0.0.1'.
 */
export function getClientIp(request: NextRequest): string {
  const xForwardedFor = request.headers.get('x-forwarded-for');
  if (xForwardedFor) {
    const ips = xForwardedFor.split(',').map((ip) => ip.trim());
    if (ips[0]) return ips[0];
  }

  const xRealIp = request.headers.get('x-real-ip');
  if (xRealIp) return xRealIp.trim();

  return '127.0.0.1';
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Checks sliding window rate limit for a given key.
 *
 * @param key Unique key (e.g., `admin_auth:192.168.1.1`)
 * @param limit Max allowed requests within window
 * @param windowSeconds Window duration in seconds
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): RateLimitResult {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  cleanupExpired(windowMs);

  const record = rateLimitStore.get(key) || { timestamps: [] };
  const cutoff = now - windowMs;

  // Filter timestamps within current sliding window
  const activeTimestamps = record.timestamps.filter((t) => t > cutoff);

  if (activeTimestamps.length >= limit) {
    const oldestTimestamp = activeTimestamps[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldestTimestamp + windowMs - now) / 1000)
    );

    return {
      allowed: false,
      limit,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  activeTimestamps.push(now);
  rateLimitStore.set(key, { timestamps: activeTimestamps });

  return {
    allowed: true,
    limit,
    remaining: limit - activeTimestamps.length,
    retryAfterSeconds: 0,
  };
}

/**
 * Helper to construct standard 429 Too Many Requests response with Retry-After header.
 */
export function rateLimitExceededResponse(retryAfterSeconds: number): NextResponse {
  return NextResponse.json(
    {
      success: false,
      error: `Too many requests. Please try again in ${retryAfterSeconds} seconds.`,
      retryAfter: retryAfterSeconds,
    },
    {
      status: 429,
      headers: {
        'Retry-After': String(retryAfterSeconds),
      },
    }
  );
}
