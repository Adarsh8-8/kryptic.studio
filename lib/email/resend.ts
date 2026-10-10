import { Resend } from 'resend';
import { BookingRecord } from '@/types/booking';

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || apiKey.includes('placeholder') || apiKey.includes('re_123456789')) {
    return null;
  }
  return new Resend(apiKey);
}

function getAppUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL || 'https://your-site-name.netlify.app';
}

function getFromEmail(): string {
  return process.env.RESEND_FROM_EMAIL || 'Your Brand <notifications@resend.dev>';
}

function getOwnerEmail(): string {
  return process.env.OWNER_EMAIL || process.env.ADMIN_EMAIL || 'founder@kryptic.studio';
}

function formatDateTimeForDisplay(isoString: string, timeZone: string): string {
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short',
      timeZone: timeZone || 'UTC',
    }).format(date);
  } catch {
    return isoString;
  }
}

export function escapeHtml(str?: string | null): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ==============================================================================
// 1. OWNER NOTIFICATION EMAIL (New Booking Request)
// ==============================================================================
export function buildOwnerNotificationHtml(booking: BookingRecord): string {
  const appUrl = getAppUrl();
  const adminUrl = `${appUrl}/admin?id=${booking.id}`;
  const formattedClientTime = formatDateTimeForDisplay(booking.start_time, booking.timezone);
  const safeClientName = escapeHtml(booking.client_name);
  const safeCompany = booking.client_company ? escapeHtml(booking.client_company) : null;
  const safePurpose = escapeHtml(booking.purpose);

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>New Booking Request - ${booking.booking_reference}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #050308; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #f8fafc;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #050308; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" max-width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #0e0a16; border: 1px solid rgba(168, 85, 247, 0.25); border-radius: 20px; overflow: hidden; box-shadow: 0 20px 50px rgba(0,0,0,0.8);">
          <!-- Header -->
          <tr>
            <td style="padding: 32px 32px 24px; border-bottom: 1px solid rgba(255, 255, 255, 0.08); background: linear-gradient(180deg, rgba(168, 85, 247, 0.12) 0%, rgba(14, 10, 22, 0) 100%);">
              <div style="font-size: 11px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #c084fc; margin-bottom: 8px;">
                ACTION REQUIRED &bull; NEW BOOKING REQUEST
              </div>
              <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #ffffff; letter-spacing: -0.02em;">
                Consultation Request: ${safeClientName}
              </h1>
              <div style="margin-top: 8px; font-size: 13px; color: rgba(255, 255, 255, 0.6);">
                Booking Reference: <span style="font-family: monospace; color: #ffffff; font-weight: 600;">${booking.booking_reference}</span>
              </div>
            </td>
          </tr>

          <!-- Content Details -->
          <tr>
            <td style="padding: 32px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 12px; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 16px 20px; border-bottom: 1px solid rgba(255, 255, 255, 0.06);">
                    <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: rgba(255, 255, 255, 0.45);">Client</div>
                    <div style="font-size: 15px; font-weight: 600; color: #ffffff; margin-top: 4px;">
                      ${safeClientName}
                      ${safeCompany ? `<span style="color: #c084fc; font-weight: normal;">(${safeCompany})</span>` : ''}
                    </div>
                    <div style="font-size: 13px; color: #a855f7; margin-top: 2px;">
                      <a href="mailto:${booking.client_email}" style="color: #c084fc; text-decoration: none;">${booking.client_email}</a>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 16px 20px; border-bottom: 1px solid rgba(255, 255, 255, 0.06);">
                    <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: rgba(255, 255, 255, 0.45);">Requested Time & Duration</div>
                    <div style="font-size: 15px; font-weight: 600; color: #ffffff; margin-top: 4px;">
                      ${formattedClientTime}
                    </div>
                    <div style="font-size: 13px; color: rgba(255, 255, 255, 0.6); margin-top: 2px;">
                      Duration: <strong style="color: #ffffff;">${booking.duration_minutes} Minutes</strong> &bull; Timezone: ${booking.timezone}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 16px 20px;">
                    <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: rgba(255, 255, 255, 0.45);">Discussion Purpose</div>
                    <div style="font-size: 14px; line-height: 1.5; color: rgba(255, 255, 255, 0.85); margin-top: 6px; font-style: italic;">
                      &ldquo;${safePurpose}&rdquo;
                    </div>
                  </td>
                </tr>
              </table>

              <!-- CTA to Admin Dashboard -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 24px;">
                <tr>
                  <td align="center">
                    <a href="${adminUrl}" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #e9d5ff 0%, #c084fc 40%, #9333ea 100%); color: #0e0416; font-size: 14px; font-weight: 700; text-decoration: none; border-radius: 9999px; box-shadow: 0 0 25px rgba(168, 85, 247, 0.6);">
                      Review Request in Admin Dashboard &rarr;
                    </a>
                  </td>
                </tr>
              </table>
              <div style="text-align: center; margin-top: 16px; font-size: 12px; color: rgba(255, 255, 255, 0.4);">
                Direct link: <a href="${adminUrl}" style="color: #a855f7;">${adminUrl}</a>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 20px 32px; border-top: 1px solid rgba(255, 255, 255, 0.08); text-align: center; font-size: 12px; color: rgba(255, 255, 255, 0.4);">
              Kryptic.studio Automated Notification System &bull; Confidential
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

export async function sendOwnerBookingNotificationEmail(booking: BookingRecord): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const resend = getResendClient();
  const ownerEmail = getOwnerEmail();
  const appUrl = getAppUrl();
  const adminUrl = `${appUrl}/admin?id=${booking.id}`;
  const html = buildOwnerNotificationHtml(booking);

  if (!resend) {
    console.warn('[Resend Mock Mode] Owner notification not sent: RESEND_API_KEY is not configured.');
    return {
      success: false,
      error: 'Resend is not configured (RESEND_API_KEY missing). Email was not sent.',
    };
  }

  try {
    const data = await resend.emails.send({
      from: getFromEmail(),
      to: ownerEmail,
      subject: `[Kryptic Studio] New Booking Request: ${booking.client_name} (${booking.booking_reference})`,
      html,
    });
    return { success: true, messageId: data.data?.id };
  } catch (err: any) {
    console.error('Error sending owner notification email:', err);
    return { success: false, error: err.message || 'Failed to send owner notification email' };
  }
}

// ==============================================================================
// 2. CLIENT ACCEPTANCE / CONFIRMATION EMAIL
// ==============================================================================
export function buildClientConfirmationHtml(
  booking: BookingRecord,
  meetLink?: string
): string {
  const formattedClientTime = formatDateTimeForDisplay(booking.start_time, booking.timezone);
  const safeClientName = escapeHtml(booking.client_name);
  const safePurpose = escapeHtml(booking.purpose);

  const meetSectionHtml = meetLink
    ? `
              <!-- Google Meet Button & Link -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: rgba(168, 85, 247, 0.08); border: 1px solid rgba(192, 132, 252, 0.35); border-radius: 14px; padding: 20px; margin-bottom: 24px;">
                <tr>
                  <td align="center">
                    <div style="font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.1em; color: #c084fc; margin-bottom: 8px;">
                      Join via Google Meet
                    </div>
                    <a href="${meetLink}" style="display: inline-block; padding: 13px 30px; background: linear-gradient(135deg, #e9d5ff 0%, #c084fc 35%, #9333ea 80%, #7e22ce 100%); color: #0e0416; font-size: 14px; font-weight: 700; text-decoration: none; border-radius: 9999px; box-shadow: 0 0 25px rgba(168, 85, 247, 0.7); margin-bottom: 8px;">
                      Join Video Meeting &rarr;
                    </a>
                    <div style="font-size: 12px; color: rgba(255, 255, 255, 0.5); word-break: break-all;">
                      Meeting URL: <a href="${meetLink}" style="color: #c084fc; text-decoration: underline;">${meetLink}</a>
                    </div>
                  </td>
                </tr>
              </table>
    `
    : `
              <!-- Calendar Notice -->
              <div style="background-color: rgba(168, 85, 247, 0.06); border: 1px solid rgba(192, 132, 252, 0.25); border-radius: 14px; padding: 16px 20px; text-align: center; margin-bottom: 24px;">
                <div style="font-size: 13px; color: #c084fc; font-weight: 600; margin-bottom: 4px;">Calendar Invite Delivered</div>
                <div style="font-size: 12px; color: rgba(255, 255, 255, 0.65);">
                  An invitation has been scheduled directly on your calendar with session details.
                </div>
              </div>
    `;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Session Confirmed - Kryptic.studio</title>
</head>
<body style="margin: 0; padding: 0; background-color: #050308; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #f8fafc;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #050308; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" max-width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #0e0a16; border: 1.5px solid rgba(192, 132, 252, 0.4); border-radius: 20px; overflow: hidden; box-shadow: 0 25px 60px rgba(0,0,0,0.85), 0 0 40px rgba(168, 85, 247, 0.25);">
          <!-- Header -->
          <tr>
            <td style="padding: 36px 32px 24px; border-bottom: 1px solid rgba(255, 255, 255, 0.08); background: linear-gradient(180deg, rgba(168, 85, 247, 0.16) 0%, rgba(14, 10, 22, 0) 100%); text-align: center;">
              <div style="display: inline-block; padding: 4px 14px; border-radius: 9999px; background-color: rgba(168, 85, 247, 0.18); border: 1px solid rgba(192, 132, 252, 0.4); font-size: 11px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #c084fc; margin-bottom: 12px;">
                CONFIRMED &bull; ${booking.booking_reference}
              </div>
              <h1 style="margin: 0; font-size: 26px; font-weight: 700; color: #ffffff; letter-spacing: -0.03em;">
                Your Session Is Scheduled
              </h1>
              <p style="margin: 10px 0 0; font-size: 14px; color: rgba(255, 255, 255, 0.7); line-height: 1.5;">
                Hello ${safeClientName}, your consultation request with Kryptic.studio has been approved.
              </p>
            </td>
          </tr>

          <!-- Schedule Card -->
          <tr>
            <td style="padding: 32px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 14px; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 20px;">
                    <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.12em; color: rgba(255, 255, 255, 0.45);">Date & Time</div>
                    <div style="font-size: 17px; font-weight: 700; color: #ffffff; margin-top: 4px;">
                      ${formattedClientTime}
                    </div>
                    <div style="font-size: 13px; color: #c084fc; margin-top: 4px;">
                      Duration: ${booking.duration_minutes} Minutes
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 16px 20px; border-top: 1px solid rgba(255, 255, 255, 0.06);">
                    <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.12em; color: rgba(255, 255, 255, 0.45);">Discussion Topic</div>
                    <div style="font-size: 14px; color: rgba(255, 255, 255, 0.85); margin-top: 4px;">
                      ${safePurpose}
                    </div>
                  </td>
                </tr>
              </table>

              ${meetSectionHtml}

              <!-- Joining Instructions -->
              <div style="background-color: rgba(255, 255, 255, 0.02); border-left: 3px solid #9333ea; padding: 14px 18px; border-radius: 0 8px 8px 0; margin-bottom: 24px;">
                <div style="font-size: 13px; font-weight: 600; color: #ffffff; margin-bottom: 4px;">Important Instructions</div>
                <ul style="margin: 0; padding-left: 18px; font-size: 13px; color: rgba(255, 255, 255, 0.7); line-height: 1.6;">
                  <li>Please join the meeting link 2 minutes before the scheduled time.</li>
                  <li>Ensure your microphone and camera permissions are enabled in your browser.</li>
                  <li>Calendar event notifications are scheduled for 30 minutes and 10 minutes prior to the meeting.</li>
                  <li>An official calendar invitation has also been delivered to your email account.</li>
                </ul>
              </div>

              <div style="font-size: 13px; color: rgba(255, 255, 255, 0.5); text-align: center;">
                Need to reschedule or have questions prior to the call? Simply reply to this email.
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 32px; border-top: 1px solid rgba(255, 255, 255, 0.08); text-align: center; font-size: 12px; color: rgba(255, 255, 255, 0.4);">
              &copy; ${new Date().getFullYear()} Kryptic.studio &bull; All Rights Reserved
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

export async function sendClientBookingConfirmedEmail(
  booking: BookingRecord,
  meetLink: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const resend = getResendClient();
  const html = buildClientConfirmationHtml(booking, meetLink);

  if (!resend) {
    console.warn('[Resend Mock Mode] Client confirmation not sent: RESEND_API_KEY is not configured.');
    return {
      success: false,
      error: 'Resend is not configured (RESEND_API_KEY missing). Email was not sent.',
    };
  }

  try {
    const data = await resend.emails.send({
      from: getFromEmail(),
      to: booking.client_email,
      subject: `Your Kryptic.studio Session is Confirmed (${booking.booking_reference})`,
      html,
    });
    return { success: true, messageId: data.data?.id };
  } catch (err: any) {
    console.error('Error sending client confirmation email:', err);
    return { success: false, error: err.message || 'Failed to send client confirmation email' };
  }
}

// ==============================================================================
// 3. CLIENT DECLINE EMAIL
// ==============================================================================
export function buildClientDeclinedHtml(
  booking: BookingRecord,
  reason?: string
): string {
  const appUrl = getAppUrl();
  const formattedClientTime = formatDateTimeForDisplay(booking.start_time, booking.timezone);
  const safeClientName = escapeHtml(booking.client_name);
  const safeReason = reason ? escapeHtml(reason) : '';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Consultation Update - Kryptic.studio</title>
</head>
<body style="margin: 0; padding: 0; background-color: #050308; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #f8fafc;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #050308; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" max-width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #0e0a16; border: 1px solid rgba(255, 255, 255, 0.12); border-radius: 20px; overflow: hidden; box-shadow: 0 20px 50px rgba(0,0,0,0.8);">
          <!-- Header -->
          <tr>
            <td style="padding: 32px 32px 20px; border-bottom: 1px solid rgba(255, 255, 255, 0.08); text-align: center;">
              <h1 style="margin: 0; font-size: 22px; font-weight: 700; color: #ffffff; letter-spacing: -0.02em;">
                Consultation Request Update
              </h1>
              <div style="margin-top: 8px; font-size: 13px; color: rgba(255, 255, 255, 0.5);">
                Reference: <span style="font-family: monospace; color: #ffffff;">${booking.booking_reference}</span>
              </div>
            </td>
          </tr>

          <!-- Message -->
          <tr>
            <td style="padding: 32px;">
              <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: rgba(255, 255, 255, 0.85);">
                Hello ${safeClientName},
              </p>
              <p style="margin: 0 0 20px; font-size: 15px; line-height: 1.6; color: rgba(255, 255, 255, 0.7);">
                Thank you for your interest in collaborating with Kryptic.studio. Unfortunately, we are unable to accommodate your requested consultation slot on <strong style="color: #ffffff;">${formattedClientTime}</strong>.
              </p>

              ${
                safeReason
                  ? `
              <div style="background-color: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 10px; padding: 14px 18px; margin-bottom: 24px; font-size: 14px; color: rgba(255, 255, 255, 0.75);">
                <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: rgba(255, 255, 255, 0.45); margin-bottom: 4px;">Note from the team</div>
                ${safeReason}
              </div>
              `
                  : ''
              }

              <p style="margin: 0 0 24px; font-size: 15px; line-height: 1.6; color: rgba(255, 255, 255, 0.7);">
                We invite you to select an alternative date and time through our booking studio, or feel free to reply directly to this email with your project details.
              </p>

              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <a href="${appUrl}/book" style="display: inline-block; padding: 12px 28px; background-color: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.2); color: #ffffff; font-size: 14px; font-weight: 600; text-decoration: none; border-radius: 9999px;">
                      Select Alternative Time &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 20px 32px; border-top: 1px solid rgba(255, 255, 255, 0.08); text-align: center; font-size: 12px; color: rgba(255, 255, 255, 0.4);">
              &copy; ${new Date().getFullYear()} Kryptic.studio &bull; All Rights Reserved
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

export async function sendClientBookingDeclinedEmail(
  booking: BookingRecord,
  reason?: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const resend = getResendClient();
  const html = buildClientDeclinedHtml(booking, reason);

  if (!resend) {
    console.warn('[Resend Mock Mode] Client decline not sent: RESEND_API_KEY is not configured.');
    return {
      success: false,
      error: 'Resend is not configured (RESEND_API_KEY missing). Email was not sent.',
    };
  }

  try {
    const data = await resend.emails.send({
      from: getFromEmail(),
      to: booking.client_email,
      subject: `Update regarding your Kryptic.studio consultation (${booking.booking_reference})`,
      html,
    });
    return { success: true, messageId: data.data?.id };
  } catch (err: any) {
    console.error('Error sending client declined email:', err);
    return { success: false, error: err.message || 'Failed to send client declined email' };
  }
}

export async function sendOwnerContactMessageEmail(
  senderEmail: string,
  message: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const resend = getResendClient();
  const ownerEmail = getOwnerEmail();
  const safeSender = escapeHtml(senderEmail);
  const safeMessage = escapeHtml(message);

  if (!resend) {
    return {
      success: false,
      error: 'Resend is not configured (RESEND_API_KEY missing).',
    };
  }

  try {
    const data = await resend.emails.send({
      from: getFromEmail(),
      to: ownerEmail,
      subject: `[Kryptic Studio] New message from ${senderEmail.replace(/[\r\n]/g, '')}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; padding: 24px; color: #111;">
          <h2 style="font-size: 20px; font-weight: 700; margin-bottom: 16px;">New Direct Contact Message</h2>
          <p style="margin-bottom: 8px;"><strong>From:</strong> <a href="mailto:${safeSender}">${safeSender}</a></p>
          <p style="margin-bottom: 8px;"><strong>Message:</strong></p>
          <div style="background-color: #f7f7f9; border-left: 4px solid #a855f7; padding: 14px 18px; border-radius: 4px; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${safeMessage}</div>
        </div>
      `,
    });
    return { success: true, messageId: data.data?.id };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to send via Resend' };
  }
}

