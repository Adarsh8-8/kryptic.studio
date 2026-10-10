import { getGmailClient, isGoogleConfigured } from '@/lib/google/auth';

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  fromName?: string;
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  provider?: 'gmail' | 'resend';
  error?: string;
}

export function isGmailConfigured(): boolean {
  return isGoogleConfigured();
}

/**
 * Converts HTML email templates to readable plain-text by stripping tags
 * and restoring HTML entities to plain characters.
 */
export function htmlToPlainText(html: string): string {
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&ldquo;/g, '"')
    .replace(/&rdquo;/g, '"')
    .replace(/&bull;/g, '•')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Builds a compliant RFC 2822 email message string with UTF-8 encoding.
 */
export function buildRawMimeMessage({
  to,
  subject,
  html,
  text,
  fromName = 'Kryptic Studio',
}: SendEmailOptions): string {
  const cleanTo = to.replace(/[\r\n]+/g, '').trim();
  const cleanFromName = fromName.replace(/[\r\n]+/g, ' ').trim();
  const cleanSubject = subject.replace(/[\r\n]+/g, ' ').trim();

  const fromEmail = process.env.OWNER_EMAIL || process.env.ADMIN_EMAIL || '';
  const fromHeader = fromEmail
    ? `"${cleanFromName}" <${fromEmail}>`
    : `"${cleanFromName}"`;

  // Encode subject with UTF-8 base64
  const encodedSubject = `=?UTF-8?B?${Buffer.from(cleanSubject, 'utf-8').toString('base64')}?=`;

  const boundary = `kryptic_boundary_${Date.now()}_${Math.random().toString(36).substring(2)}`;
  const plainText = text || htmlToPlainText(html);

  // Format Base64 content chunks to <= 76 characters per line per RFC 2045 section 6.8
  const formatBase64Chunks = (str: string): string => {
    const b64 = Buffer.from(str, 'utf-8').toString('base64');
    return b64.match(/.{1,76}/g)?.join('\r\n') || b64;
  };

  const lines = [
    `Date: ${new Date().toUTCString()}`,
    `From: ${fromHeader}`,
    `To: <${cleanTo}>`,
    `Subject: ${encodedSubject}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    formatBase64Chunks(plainText),
    '',
    `--${boundary}`,
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    formatBase64Chunks(html),
    '',
    `--${boundary}--`,
  ];

  return lines.join('\r\n');
}

/**
 * Sends an email using the Google Gmail API (users.messages.send)
 * under the authenticated Google Workspace or personal Gmail account.
 */
export async function sendEmailViaGmail(
  options: SendEmailOptions
): Promise<SendEmailResult> {
  const gmail = getGmailClient();
  if (!gmail) {
    return {
      success: false,
      error: 'Gmail API client is not configured.',
    };
  }

  try {
    const rawMime = buildRawMimeMessage(options);
    const rawBase64Url = Buffer.from(rawMime, 'utf-8').toString('base64url');

    const res = await gmail.users.messages.send({
      userId: 'me',
      requestBody: {
        raw: rawBase64Url,
      },
    });

    if (!res.data.id) {
      return {
        success: false,
        error: 'Gmail API did not return a message ID.',
      };
    }

    return {
      success: true,
      messageId: res.data.id,
      provider: 'gmail',
    };
  } catch (err: any) {
    const errorMsg = err.response?.data?.error?.message || err.message || 'Failed to send email via Gmail API';
    console.error('Gmail API send error:', errorMsg);
    return {
      success: false,
      error: errorMsg,
      provider: 'gmail',
    };
  }
}
