# Kryptic.studio — Booking & Approval System Setup Guide

This document outlines the complete setup, configuration, and verification procedures for the **Kryptic.studio** appointment booking and manual approval system.

---

## 1. System Architecture & Workflow

```
[ Visitor on /book ]
       │
       ▼ (1) Picks Date, Time, Duration, submits request
[ POST /api/bookings ]
       │
       ▼ (2) Server validates data, checks slot availability
[ Supabase PostgreSQL ] ──> Status: 'pending' (DB exclusion constraint prevents overlaps)
       │
       ▼ (3) Sends notification email via Resend
[ Studio Owner ] ──> Receives email with details & link to /admin
       │
       ▼ (4) Owner logs into /admin & clicks "Accept" (or "Decline")
[ POST /api/admin/bookings/[id]/accept ]
       │
       ├─► (4a) Re-checks for confirmed slot conflicts
       ├─► (4b) Creates Google Calendar event with Google Meet link
       │        & sets owner popup reminders at 30 min and 10 min
       ├─► (4c) Updates database status: 'confirmed' (idempotent)
       └─► (4d) Sends client confirmation email with Meet link & calendar info
```

---

## 2. Supabase Setup (Database & Security)

### Step 2.1: Supabase Credentials & Settings
1. Navigate to [https://supabase.com](https://supabase.com) and open your project.
2. In **Project Settings** > **API**, retrieve your credentials under **Project API keys**:
   - **Project URL** -> `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / public key** -> `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role key** (Secret) -> `SUPABASE_SERVICE_ROLE_KEY`
3. In **Project Settings** > **General**, ensure your database timezone is UTC or matches your intended default.

> [!CAUTION]
> **Never** expose `SUPABASE_SERVICE_ROLE_KEY` to client-side bundles or public repositories. Never prefix it with `NEXT_PUBLIC_`. It bypasses Row Level Security and must only be accessed by server routes (`app/api/*`). The client-side application must only receive `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

---

### Step 2.2: Apply the Corrected SQL Schema

You do **NOT** need to write or edit SQL manually in the browser. Use the unified, idempotent SQL file prepared in this repository:

1. **Open the corrected SQL file**:
   - File path: [`scripts/schema.sql`](./scripts/schema.sql)
   - Alternatively, [`supabase/migrations/20250101000000_create_bookings_schema.sql`](./supabase/migrations/20250101000000_create_bookings_schema.sql) contains identical code for version-controlled migration tooling.
2. **Copy the complete contents**:
   - Select the entire file (e.g. `Ctrl+A` or `Cmd+A`) and copy it (`Ctrl+C` or `Cmd+C`).
3. **Paste & Execute in Supabase**:
   - In your Supabase Dashboard, click **SQL Editor** in the left sidebar.
   - Click **+ New Query**.
   - Paste the copied SQL into the editor (`Ctrl+V` or `Cmd+V`).
   - Click **Run** (or press `Ctrl+Enter` / `Cmd+Enter`).
   - You should see: `Success. No rows returned`.

> [!NOTE]
> **Single File vs Separate Migrations:**
> `scripts/schema.sql` is completely self-contained, repeatable, and idempotent. It safe to run on a brand-new project or an existing database:
> - Tables and columns use `CREATE TABLE IF NOT EXISTS` and `ADD COLUMN IF NOT EXISTS`.
> - Check constraints and exclusion constraints are dropped and recreated cleanly.
> - Outdated/insecure policies (`Allow public select own booking by reference`, `Allow authenticated full access`) are dropped automatically.
> - There are no destructive table drops or data-wiping statements. You do **not** need to run any separate migration files.

---

### Step 2.3: Verify Database Setup in Supabase Dashboard

After running the script, verify that the database objects and security layers are in place:

1. **Verify Table & Columns** (**Table Editor** > `bookings`):
   - Check that `bookings` exists.
   - Required columns: `id`, `booking_reference`, `client_name`, `client_email`, `client_company`, `purpose`, `duration_minutes`, `start_time`, `end_time`, `timezone`, `status`, `google_calendar_event_id`, `google_meet_link`, `notification_sent_at`, `confirmation_sent_at`, `decline_reason`, `created_at`, `updated_at`.
2. **Verify Row Level Security (RLS)** (**Database** > **Tables** > `bookings` or **Authentication** > **Policies**):
   - Confirm **RLS is ENABLED** on `public.bookings`.
   - Confirm only the single strict service-role policy exists:
     - `Allow service_role full access` (FOR ALL TO `service_role` USING `true` WITH CHECK `true`).
   - Confirm that **zero** policies exist for `anon` or `authenticated`. All public visitor submissions go through your server-side Next.js route (`/api/bookings`) using the service-role key, completely locking down the table from direct client-side read, insert, update, or delete requests.
   - Confirm that any unsafe policies (such as public SELECT with `true` or unrestricted authenticated access) are absent.
3. **Verify Constraints & Extensions** (**Database** > **Extensions** & **Database** > **Indexes**):
   - `btree_gist` and `uuid-ossp` extensions show as **Active**.
   - Constraint `no_overlapping_confirmed_bookings` is active (prevents overlapping `confirmed` or `accepted` meetings).
   - Constraint `bookings_status_check` validates `status IN ('pending', 'confirmed', 'accepted', 'declined', 'cancelled')`.

---

## 3. Resend Setup (Transactional Emails)

### Step 3.1: Obtain API Key
1. Sign up or log into [https://resend.com](https://resend.com).
2. Go to **API Keys** > **Create API Key** with Full Access.
3. Set `RESEND_API_KEY` in your `.env.local`.

### Step 3.2: Configure Sending Domain
1. In Resend, go to **Domains** > **Add Domain** (`yourdomain.com`).
2. Add the generated DNS records (DKIM, SPF, MX) to your DNS registrar (Cloudflare, Namecheap, GoDaddy, etc.).
3. Once verified, configure:
   ```env
   RESEND_FROM_EMAIL=Your Brand <verified-sender@example.com>
   ```
4. For staging/local testing before DNS propagation, you can use:
   ```env
   RESEND_FROM_EMAIL=Your Brand <test-sender@resend.dev>
   ```
   *(Note: Resend's test domain only sends to the email address registered with your Resend account).*

### Step 3.3: Set Owner Notification Address
Set `OWNER_EMAIL` to the inbox where you want to receive new booking requests:
```env
OWNER_EMAIL=your-personal-or-studio-email@gmail.com
```

---

## 4. Google Calendar & Google Meet API Setup

### Step 4.1: Google Cloud Project & Enable Calendar API
1. Visit the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project (e.g., `Kryptic Studio Bookings`).
3. In the sidebar, navigate to **APIs & Services** > **Library**.
4. Search for **Google Calendar API** and click **Enable**.

### Step 4.2: OAuth Consent Screen
1. Go to **APIs & Services** > **OAuth consent screen**.
2. Select **External** (or **Internal** if using Google Workspace).
3. Fill in App Name (`Kryptic Studio`) and user support email.
4. Add the scope:
   - `https://www.googleapis.com/auth/calendar` (or `https://www.googleapis.com/auth/calendar.events`)
5. If in "Testing" mode, add your Google account under **Test users**.

### Step 4.3: Create OAuth 2.0 Client Credentials
1. Go to **APIs & Services** > **Credentials** > **Create Credentials** > **OAuth Client ID**.
2. Application type: **Web application**.
3. Name: `Kryptic Studio Web Server`.
4. Authorized redirect URIs:
   - `https://developers.google.com/oauthplayground` (useful for 1-click token generation)
   - `https://your-site-name.netlify.app/api/auth/google/callback` (optional)
5. Save your **Client ID** and **Client Secret**:
   ```env
   GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=GOCSPX-your-client-secret
   ```

### Step 4.4: Generate the Offline Refresh Token
To obtain `GOOGLE_REFRESH_TOKEN` quickly via OAuth Playground:
1. Open [Google OAuth 2.0 Playground](https://developers.google.com/oauthplayground).
2. Click the ⚙️ gear icon in top right:
   - Check **"Use your own OAuth credentials"**.
   - Enter your `OAuth Client ID` and `OAuth Client Secret`.
3. In Step 1 on the left, scroll to **Google Calendar API v3** and select:
   - `https://www.googleapis.com/auth/calendar`
4. Click **Authorize APIs** and sign into the Google account hosting your calendar.
5. In Step 2, click **Exchange authorization code for tokens**.
6. Copy the **Refresh token** and paste it into:
   ```env
   GOOGLE_REFRESH_TOKEN=1//your-refresh-token
   ```
7. Target calendar ID (optional — defaults to primary calendar):
   ```env
   # Optional: only specify if using a custom/secondary calendar
    # GOOGLE_CALENDAR_ID=your-google-calendar-id-here
    ```

    Keep the placeholder in committed examples and documentation. Set the actual calendar ID only in Netlify environment variables or an untracked local `.env` file. If Netlify secrets scanning reports a calendar ID, remove that value from repository files instead of disabling scanning. If the value was exposed, review the calendar's sharing permissions and replace any exposed credentials; update the Netlify environment variable if you change the target calendar.

### Step 4.5: Google Meet & Owner Reminders Verification
The integration is configured in `lib/google/calendar.ts`:
- **Google Meet generation**:
  ```ts
  conferenceData: {
    createRequest: {
      requestId: `meet-${booking.id}`,
      conferenceSolutionKey: { type: 'hangoutsMeet' },
    },
  }
  ```
- **Owner Pop-Up Reminders** (configured at 30 min and 10 min before event):
  ```ts
  reminders: {
    useDefault: false,
    overrides: [
      { method: 'popup', minutes: 30 },
      { method: 'popup', minutes: 10 },
    ],
  }
  ```

> [!TIP]
> **Device Notification Settings:**
> To ensure you receive the 30-minute and 10-minute popups:
> - On desktop: In Google Calendar settings, ensure **Desktop notifications** are set to "Alerts" or "Browser notifications" and browser notification permissions are granted.
> - On mobile: In Google Calendar mobile app > Settings > General > Notifications, ensure notifications are enabled.

---

## 5. Private Admin Dashboard (`/admin`)

The admin dashboard allows reviewing, accepting, and declining booking requests.

### Configuration
Set in `.env.local`:
```env
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your-secure-password
ADMIN_SESSION_SECRET=your_admin_session_hmac_secret_at_least_32_chars
```

### Security Details
- The session uses an HTTP-only, secure, `SameSite=Lax` HMAC-SHA256 signed cookie (`ks_admin_session`).
- Expired or tampered cookies are rejected.
- Administrative endpoints (`/api/admin/*`) require server-side cookie verification on every request.
- No client-side admin flags are trusted.

---

## 6. Local Testing & Verification Workflow

1. Start development server:
   ```bash
   npm run dev
   ```
2. Open `/book` in your browser.
3. Select a date, time, and click **Continue**.
4. Enter test details:
   - Purpose: "Brand Identity & CGI Commercial"
   - Duration: 30 minutes
   - Name: "Alex Mercer"
   - Email: "alex@example.com"
5. Click **Confirm Meeting**.
6. The request will be submitted to the database with status `pending`, and an owner notification will be triggered.
7. Open `/admin` in your browser.
8. Log in with your configured `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
9. The pending request will appear with full details.
10. Click **Accept**:
    - Checks for overlapping confirmed meetings.
    - Creates Google Calendar event with Google Meet link.
    - Sets 30m & 10m reminders.
    - Sends client acceptance email.
    - Updates status to `confirmed`.
11. Test **Decline**:
    - Creates a new request and click **Decline**.
    - Optional decline reason can be added.
    - Sends professional polite decline email.
    - No calendar event or Meet link is created.
