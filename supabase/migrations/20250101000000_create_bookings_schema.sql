-- ==============================================================================
-- Kryptic.studio — Booking & Approval System Database Schema
-- File: supabase/migrations/20250101000000_create_bookings_schema.sql
-- Instructions: Copy this ENTIRE script and run it once in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/_/sql
--
-- ARCHITECTURE & SECURITY MODEL:
-- - Server-Side Only: Public visitors submit bookings through the validated
--   Next.js server-side route (POST /api/bookings). The Next.js server utilizes
--   the secret SUPABASE_SERVICE_ROLE_KEY to interact with the database.
-- - Zero Public Access: Anonymous (anon) visitors and ordinary authenticated
--   users are granted NO access to public.bookings. They cannot directly
--   read, insert, update, or delete private booking records.
-- - Row Level Security (RLS) is ENABLED with a strict policy for service_role.
-- - Double-Booking Protection: An exclusion constraint backed by btree_gist
--   guarantees that no two confirmed or accepted meetings can overlap in time.
-- - Idempotent & Non-Destructive: Safe to run on fresh or existing databases
--   without dropping existing tables, losing data, or swallowing errors.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. EXTENSIONS
-- ------------------------------------------------------------------------------
-- btree_gist is required for the exclusion constraint (tstzrange with &&)
CREATE EXTENSION IF NOT EXISTS "btree_gist";
-- uuid-ossp provides UUID generator functions if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 2. TABLE DEFINITION (public.bookings)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_reference VARCHAR(32) NOT NULL UNIQUE,
    client_name VARCHAR(255) NOT NULL,
    client_email VARCHAR(255) NOT NULL,
    client_company VARCHAR(255),
    purpose TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    timezone VARCHAR(100) NOT NULL DEFAULT 'UTC',
    status VARCHAR(32) NOT NULL DEFAULT 'pending',
    google_calendar_event_id TEXT,
    google_meet_link TEXT,
    notes TEXT,
    decline_reason TEXT,
    owner_notified_at TIMESTAMPTZ,
    client_notified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Ensure all columns exist in case the table was created previously with an older definition
DO $$
BEGIN
    ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS client_company VARCHAR(255);
    ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS timezone VARCHAR(100) NOT NULL DEFAULT 'UTC';
    ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS google_calendar_event_id TEXT;
    ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS google_meet_link TEXT;
    ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS notes TEXT;
    ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS decline_reason TEXT;
    ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS owner_notified_at TIMESTAMPTZ;
    ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS client_notified_at TIMESTAMPTZ;
    ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now();
    ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();
END $$;

-- ------------------------------------------------------------------------------
-- 3. INTEGRITY CONSTRAINTS
-- ------------------------------------------------------------------------------
-- 3a. End time must be strictly after start time
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'public.bookings'::regclass
          AND conname = 'check_end_after_start'
    ) THEN
        ALTER TABLE public.bookings
        ADD CONSTRAINT check_end_after_start
        CHECK (end_time > start_time);
    END IF;
END $$;

-- 3b. Status validation constraint
DO $$
DECLARE
    v_condef text;
    v_needs_build boolean := false;
BEGIN
    SELECT pg_get_constraintdef(oid) INTO v_condef
    FROM pg_constraint
    WHERE conrelid = 'public.bookings'::regclass
      AND conname = 'bookings_status_check';

    IF v_condef IS NOT NULL THEN
        IF v_condef LIKE '%pending%'
           AND v_condef LIKE '%confirmed%'
           AND v_condef LIKE '%accepted%'
           AND v_condef LIKE '%declined%'
           AND v_condef LIKE '%cancelled%' THEN
            -- Constraint already exists and covers all valid statuses
            NULL;
        ELSE
            ALTER TABLE public.bookings DROP CONSTRAINT bookings_status_check;
            v_needs_build := true;
        END IF;
    ELSE
        v_needs_build := true;
    END IF;

    IF v_needs_build THEN
        ALTER TABLE public.bookings
        ADD CONSTRAINT bookings_status_check
        CHECK (status IN ('pending', 'confirmed', 'accepted', 'declined', 'cancelled'));
    END IF;
END $$;

-- 3c. Duration validation constraint (10, 15, 20, 30, 45, 60 minutes)
DO $$
DECLARE
    v_condef text;
    v_needs_build boolean := false;
BEGIN
    SELECT pg_get_constraintdef(oid) INTO v_condef
    FROM pg_constraint
    WHERE conrelid = 'public.bookings'::regclass
      AND conname = 'bookings_duration_minutes_check';

    IF v_condef IS NOT NULL THEN
        IF v_condef LIKE '%10%' AND v_condef LIKE '%15%' AND v_condef LIKE '%20%' AND v_condef LIKE '%30%' AND v_condef LIKE '%45%' AND v_condef LIKE '%60%' THEN
            -- Constraint already exists and covers all allowed durations
            NULL;
        ELSE
            ALTER TABLE public.bookings DROP CONSTRAINT bookings_duration_minutes_check;
            v_needs_build := true;
        END IF;
    ELSE
        v_needs_build := true;
    END IF;

    IF v_needs_build THEN
        ALTER TABLE public.bookings
        ADD CONSTRAINT bookings_duration_minutes_check
        CHECK (duration_minutes IN (10, 15, 20, 30, 45, 60));
    END IF;
END $$;

-- ------------------------------------------------------------------------------
-- 4. CONFLICT PREVENTION (Anti-Double-Booking Exclusion Constraint)
-- ------------------------------------------------------------------------------
-- Enforces at the PostgreSQL engine level that no two confirmed or accepted
-- bookings can ever overlap in time.
--
-- Safety and Repeatability:
-- - Inspects existing constraint definition. If it already covers both 'confirmed'
--   and 'accepted', it is preserved without unnecessary drop-and-rebuild.
-- - If an older legacy constraint exists (e.g. only covering 'confirmed'), it updates it.
-- - If errors occur (e.g. pre-existing conflicting data), PostgreSQL raises the error
--   immediately rather than silently swallowing it, ensuring double-booking protection
--   is never silently omitted.
DO $$
DECLARE
    v_condef text;
    v_needs_build boolean := false;
BEGIN
    SELECT pg_get_constraintdef(oid) INTO v_condef
    FROM pg_constraint
    WHERE conrelid = 'public.bookings'::regclass
      AND conname = 'no_overlapping_confirmed_bookings';

    IF v_condef IS NOT NULL THEN
        IF v_condef LIKE '%confirmed%' AND v_condef LIKE '%accepted%' THEN
            -- Already valid and up to date; do not drop
            RAISE NOTICE 'Constraint no_overlapping_confirmed_bookings is present and up to date.';
        ELSE
            RAISE NOTICE 'Updating legacy no_overlapping_confirmed_bookings constraint to cover confirmed and accepted statuses.';
            ALTER TABLE public.bookings DROP CONSTRAINT no_overlapping_confirmed_bookings;
            v_needs_build := true;
        END IF;
    ELSE
        v_needs_build := true;
    END IF;

    IF v_needs_build THEN
        ALTER TABLE public.bookings
        ADD CONSTRAINT no_overlapping_confirmed_bookings
        EXCLUDE USING gist (
            tstzrange(start_time, end_time) WITH &&
        ) WHERE (status IN ('confirmed', 'accepted'));
        RAISE NOTICE 'Constraint no_overlapping_confirmed_bookings created successfully.';
    END IF;
END $$;

-- ------------------------------------------------------------------------------
-- 5. INDEXES
-- ------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_start_time ON public.bookings(start_time);
CREATE INDEX IF NOT EXISTS idx_bookings_reference ON public.bookings(booking_reference);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON public.bookings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_client_email ON public.bookings(client_email);

-- ------------------------------------------------------------------------------
-- 6. AUTO-UPDATING UPDATED_AT TRIGGER
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_bookings_updated_at ON public.bookings;
CREATE TRIGGER update_bookings_updated_at
BEFORE UPDATE ON public.bookings
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 7. ROW LEVEL SECURITY (RLS) HARDENING
-- ------------------------------------------------------------------------------
-- Row Level Security is strictly ENABLED on the bookings table.
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Drop all legacy, public, and anon policies
DROP POLICY IF EXISTS "Allow public select own booking by reference" ON public.bookings;
DROP POLICY IF EXISTS "Allow authenticated full access" ON public.bookings;
DROP POLICY IF EXISTS "Allow public insert pending booking" ON public.bookings;
DROP POLICY IF EXISTS "Allow anon insert pending booking only" ON public.bookings;
DROP POLICY IF EXISTS "Allow anon insert pending booking" ON public.bookings;
DROP POLICY IF EXISTS "Public can insert bookings" ON public.bookings;
DROP POLICY IF EXISTS "Public read bookings" ON public.bookings;
DROP POLICY IF EXISTS "Allow service_role full access" ON public.bookings;

-- Policy: Service Role Full Access
-- The Next.js backend uses the server-only service_role key for all database operations:
-- - POST /api/bookings (validating and inserting pending bookings)
-- - GET /api/bookings (checking slot availability)
-- - GET /api/admin/bookings (listing bookings for authenticated admin)
-- - POST /api/admin/bookings/[id]/accept (verifying conflicts & updating to confirmed)
-- - POST /api/admin/bookings/[id]/decline (updating to declined)
CREATE POLICY "Allow service_role full access"
ON public.bookings
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- ZERO policies are granted to 'anon' or 'authenticated'.
-- Under PostgreSQL RLS default-deny behavior, any request from anon or authenticated
-- clients via the Supabase Data API / PostgREST will be completely rejected.

-- ------------------------------------------------------------------------------
-- 8. DATABASE GRANTS & PERMISSIONS (DEFENSE IN DEPTH)
-- ------------------------------------------------------------------------------
-- Grant schema usage for object resolution
GRANT USAGE ON SCHEMA public TO service_role;

-- Grant service_role full table permissions
GRANT ALL ON TABLE public.bookings TO service_role;

-- Explicitly revoke ALL table privileges from anonymous and authenticated roles.
-- This ensures that even if RLS were ever inadvertently disabled, public clients
-- cannot SELECT, INSERT, UPDATE, DELETE, TRUNCATE, or reference private booking records.
REVOKE ALL ON TABLE public.bookings FROM anon;
REVOKE ALL ON TABLE public.bookings FROM authenticated;
