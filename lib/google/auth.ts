import { google } from 'googleapis';
import type { OAuth2Client } from 'google-auth-library';

export interface GoogleConfigStatus {
  isConfigured: boolean;
  hasClientId: boolean;
  hasClientSecret: boolean;
  hasRefreshToken: boolean;
  calendarId: string;
}

function cleanEnv(val?: string): string {
  if (!val) return '';
  let str = val.trim();
  // Strip surrounding quotes if present
  if ((str.startsWith('"') && str.endsWith('"')) || (str.startsWith("'") && str.endsWith("'"))) {
    str = str.slice(1, -1).trim();
  }
  return str;
}

export function getGoogleCredentials() {
  let clientId = cleanEnv(process.env.GOOGLE_CLIENT_ID);
  let clientSecret = cleanEnv(process.env.GOOGLE_CLIENT_SECRET);
  let refreshToken = cleanEnv(process.env.GOOGLE_REFRESH_TOKEN);
  const calendarId = cleanEnv(process.env.GOOGLE_CALENDAR_ID) || 'primary';
  const redirectUri = cleanEnv(process.env.GOOGLE_REDIRECT_URI) || 'https://developers.google.com/oauthplayground';

  // Defensive sanitization: if client secret accidentally has prefix like 'client secret GOCSPX-...'
  if (clientSecret.includes(' ')) {
    const parts = clientSecret.split(/\s+/);
    clientSecret = parts[parts.length - 1];
  }

  return {
    clientId,
    clientSecret,
    refreshToken,
    calendarId,
    redirectUri,
  };
}

export function isGoogleConfigured(): boolean {
  const { clientId, clientSecret, refreshToken } = getGoogleCredentials();
  return Boolean(
    clientId &&
    clientSecret &&
    refreshToken &&
    !clientId.includes('placeholder') &&
    !clientSecret.includes('placeholder') &&
    !refreshToken.includes('placeholder')
  );
}

export function getGoogleConfigStatus(): GoogleConfigStatus {
  const { clientId, clientSecret, refreshToken, calendarId } = getGoogleCredentials();
  const configured = isGoogleConfigured();
  return {
    isConfigured: configured,
    hasClientId: Boolean(clientId && !clientId.includes('placeholder')),
    hasClientSecret: Boolean(clientSecret && !clientSecret.includes('placeholder')),
    hasRefreshToken: Boolean(refreshToken && !refreshToken.includes('placeholder')),
    calendarId,
  };
}

let cachedOAuthClient: OAuth2Client | null = null;
let lastCredsHash = '';

export function getGoogleOAuthClient(): OAuth2Client | null {
  if (!isGoogleConfigured()) {
    return null;
  }

  const { clientId, clientSecret, refreshToken, redirectUri } = getGoogleCredentials();
  const currentHash = `${clientId}:${clientSecret}:${refreshToken}:${redirectUri}`;

  if (cachedOAuthClient && lastCredsHash === currentHash) {
    return cachedOAuthClient;
  }

  const oauth2Client = new google.auth.OAuth2(
    clientId,
    clientSecret,
    redirectUri
  );

  oauth2Client.setCredentials({
    refresh_token: refreshToken,
  });

  cachedOAuthClient = oauth2Client;
  lastCredsHash = currentHash;

  return oauth2Client;
}

export function getGoogleCalendarClient() {
  const auth = getGoogleOAuthClient();
  if (!auth) return null;
  return google.calendar({ version: 'v3', auth });
}

export function getGmailClient() {
  const auth = getGoogleOAuthClient();
  if (!auth) return null;
  return google.gmail({ version: 'v1', auth });
}
