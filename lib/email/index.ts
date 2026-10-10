import { BookingRecord } from '@/types/booking';
import { isGmailConfigured, sendEmailViaGmail, SendEmailResult } from './gmail';
import {
  buildOwnerNotificationHtml,
  buildClientConfirmationHtml,
  buildClientDeclinedHtml,
  sendOwnerBookingNotificationEmail as sendResendOwnerNotification,
  sendClientBookingConfirmedEmail as sendResendClientConfirmed,
  sendClientBookingDeclinedEmail as sendResendClientDeclined,
  escapeHtml,
  sendOwnerContactMessageEmail,
} from './resend';

export interface EmailProviderStatus {
  activeProvider: 'gmail' | 'resend' | 'none';
  isGmailActive: boolean;
  isResendActive: boolean;
  ownerEmail: string;
}

export function isResendConfigured(): boolean {
  const apiKey = process.env.RESEND_API_KEY;
  return Boolean(
    apiKey &&
    !apiKey.includes('placeholder') &&
    !apiKey.includes('re_123456789')
  );
}

export function getEmailProviderStatus(): EmailProviderStatus {
  const gmailActive = isGmailConfigured();
  const resendActive = isResendConfigured();
  const ownerEmail = process.env.OWNER_EMAIL || process.env.ADMIN_EMAIL || 'founder@kryptic.studio';

  let activeProvider: 'gmail' | 'resend' | 'none' = 'none';
  if (gmailActive) {
    activeProvider = 'gmail';
  } else if (resendActive) {
    activeProvider = 'resend';
  }

  return {
    activeProvider,
    isGmailActive: gmailActive,
    isResendActive: resendActive,
    ownerEmail,
  };
}

/**
 * Sends notification email to studio owner when a new booking request is placed.
 * Priority: Gmail API -> Resend -> Mock
 */
export async function sendOwnerBookingNotification(
  booking: BookingRecord
): Promise<SendEmailResult> {
  const ownerEmail = process.env.OWNER_EMAIL || process.env.ADMIN_EMAIL;
  if (!ownerEmail) {
    return {
      success: false,
      error: 'Owner email (OWNER_EMAIL) is not configured in environment.',
    };
  }

  const subject = `[Kryptic Studio] New Session Request: ${booking.client_name} (${booking.booking_reference})`;
  const html = buildOwnerNotificationHtml(booking);

  // 1. Try Gmail API as primary provider
  if (isGmailConfigured()) {
    const res = await sendEmailViaGmail({
      to: ownerEmail,
      subject,
      html,
      fromName: 'Kryptic Studio Bookings',
    });
    if (res.success) {
      return res;
    }
    console.warn('Gmail API failed for owner notification, checking fallback provider:', res.error);
  }

  // 2. Try Resend if Gmail is not configured or failed
  if (isResendConfigured()) {
    const res = await sendResendOwnerNotification(booking);
    return {
      success: res.success,
      messageId: res.messageId,
      provider: 'resend',
      error: res.error,
    };
  }

  // 3. Fallback when neither is configured
  console.log('[Email Mock Mode] Owner notification logged (no live email provider active):', {
    to: ownerEmail,
    subject,
  });
  return {
    success: false,
    error: 'No active email provider (Gmail API or Resend) is configured.',
  };
}

/**
 * Sends confirmation email with genuine Google Meet link to client.
 * Priority: Gmail API -> Resend -> Mock
 */
export async function sendClientBookingConfirmed(
  booking: BookingRecord,
  meetLink?: string
): Promise<SendEmailResult> {
  const subject = `Your Kryptic.studio Session is Confirmed (${booking.booking_reference})`;
  const html = buildClientConfirmationHtml(booking, meetLink || '');

  // 1. Try Gmail API as primary provider
  if (isGmailConfigured()) {
    const res = await sendEmailViaGmail({
      to: booking.client_email,
      subject,
      html,
      fromName: 'Kryptic Studio',
    });
    if (res.success) {
      return res;
    }
    console.warn('Gmail API failed for client confirmation, checking fallback provider:', res.error);
  }

  // 2. Try Resend if Gmail is not configured or failed
  if (isResendConfigured()) {
    const res = await sendResendClientConfirmed(booking, meetLink || '');
    return {
      success: res.success,
      messageId: res.messageId,
      provider: 'resend',
      error: res.error,
    };
  }

  // 3. Fallback when neither is configured
  console.log('[Email Mock Mode] Client confirmation logged (no live email provider active):', {
    to: booking.client_email,
    subject,
    meetLink,
  });
  return {
    success: false,
    error: 'No active email provider (Gmail API or Resend) is configured.',
  };
}

/**
 * Sends decline email to client.
 * Priority: Gmail API -> Resend -> Mock
 */
export async function sendClientBookingDeclined(
  booking: BookingRecord,
  reason?: string
): Promise<SendEmailResult> {
  const subject = `Update regarding your Kryptic.studio session (${booking.booking_reference})`;
  const html = buildClientDeclinedHtml(booking, reason);

  // 1. Try Gmail API as primary provider
  if (isGmailConfigured()) {
    const res = await sendEmailViaGmail({
      to: booking.client_email,
      subject,
      html,
      fromName: 'Kryptic Studio',
    });
    if (res.success) {
      return res;
    }
    console.warn('Gmail API failed for client decline, checking fallback provider:', res.error);
  }

  // 2. Try Resend if Gmail is not configured or failed
  if (isResendConfigured()) {
    const res = await sendResendClientDeclined(booking, reason);
    return {
      success: res.success,
      messageId: res.messageId,
      provider: 'resend',
      error: res.error,
    };
  }

  // 3. Fallback when neither is configured
  console.log('[Email Mock Mode] Client decline logged (no live email provider active):', {
    to: booking.client_email,
    subject,
  });
  return {
    success: false,
    error: 'No active email provider (Gmail API or Resend) is configured.',
  };
}

/**
 * Sends notification email to admin when a new direct contact message is received.
 * Safely HTML-escapes content, strips header injections, and fails soft if unconfigured.
 */
export async function sendAdminContactMessageNotification(
  senderEmail: string,
  message: string
): Promise<SendEmailResult> {
  const ownerEmail = process.env.OWNER_EMAIL || process.env.ADMIN_EMAIL;
  if (!ownerEmail) {
    return {
      success: false,
      error: 'Owner email (OWNER_EMAIL) is not configured in environment.',
    };
  }

  const safeSender = escapeHtml(senderEmail);
  const safeMessage = escapeHtml(message);
  const cleanSubject = `[Kryptic Studio] New message from ${senderEmail.replace(/[\r\n]/g, '')}`;
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; padding: 24px; color: #111;">
      <h2 style="font-size: 20px; font-weight: 700; margin-bottom: 16px;">New Direct Contact Message</h2>
      <p style="margin-bottom: 8px;"><strong>From:</strong> <a href="mailto:${safeSender}">${safeSender}</a></p>
      <p style="margin-bottom: 8px;"><strong>Message:</strong></p>
      <div style="background-color: #f7f7f9; border-left: 4px solid #a855f7; padding: 14px 18px; border-radius: 4px; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${safeMessage}</div>
    </div>
  `;

  if (isGmailConfigured()) {
    const res = await sendEmailViaGmail({
      to: ownerEmail,
      subject: cleanSubject,
      html,
      fromName: 'Kryptic Studio Messages',
    });
    if (res.success) return res;
    console.warn('Gmail API failed for message notification, trying fallback:', res.error);
  }

  if (isResendConfigured()) {
    const res = await sendOwnerContactMessageEmail(senderEmail, message);
    return {
      success: res.success,
      messageId: res.messageId,
      provider: 'resend',
      error: res.error,
    };
  }

  return {
    success: false,
    error: 'No active email provider configured for message notifications.',
  };
}

