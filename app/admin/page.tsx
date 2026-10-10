'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { KsLogo } from '@/components/ui/KsLogo';
import { BookingRecord, BookingStatus } from '@/types/booking';
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RefreshCw,
  LogOut,
  Video,
  ExternalLink,
  Search,
  Filter,
  User,
  Mail,
  Building,
  ShieldCheck,
  Lock,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Bookings state
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [activeTab, setActiveTab] = useState<BookingStatus | 'all'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoadingBookings, setIsLoadingBookings] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Selected booking for inspection modal
  const [inspectBooking, setInspectBooking] = useState<BookingRecord | null>(null);

  // Decline modal state
  const [declineTarget, setDeclineTarget] = useState<BookingRecord | null>(null);
  const [declineReason, setDeclineReason] = useState('');

  // Top-level Section State (Bookings vs Messages)
  const [activeSection, setActiveSection] = useState<'bookings' | 'messages'>('bookings');

  // Direct Messages state
  interface AdminContactMessage {
    id: string;
    email: string;
    message: string;
    status: 'new' | 'read' | 'replied';
    created_at: string;
  }
  const [messages, setMessages] = useState<AdminContactMessage[]>([]);
  const [messagesTab, setMessagesTab] = useState<'all' | 'new' | 'read' | 'replied'>('all');
  const [messageSearchQuery, setMessageSearchQuery] = useState('');
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [updatingMessageId, setUpdatingMessageId] = useState<string | null>(null);

  // Integration Diagnostics state
  const [integrations, setIntegrations] = useState<{
    googleCalendar?: { configured: boolean; calendarId: string };
    gmail?: { configured: boolean; sender: string };
    emailProvider?: { active: string; isGmailActive: boolean; isResendActive: boolean };
    supabase?: { configured: boolean; storageMode: string };
  } | null>(null);

  const fetchIntegrations = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/integrations');
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.integrations) {
          setIntegrations(data.integrations);
        }
      }
    } catch (err: any) {
      console.error('Failed to fetch integrations status:', err);
    }
  }, []);

  const fetchBookings = useCallback(async () => {
    setIsLoadingBookings(true);
    setActionError('');
    try {
      const res = await fetch('/api/admin/bookings?status=all');
      if (res.status === 401) {
        setIsAuthenticated(false);
        return;
      }
      const data = await res.json();
      if (data.success && Array.isArray(data.bookings)) {
        setBookings(data.bookings);
      }
    } catch (err: any) {
      console.error('Failed to load bookings:', err);
    } finally {
      setIsLoadingBookings(false);
    }
  }, []);

  const fetchMessages = useCallback(async () => {
    setIsLoadingMessages(true);
    try {
      const res = await fetch('/api/admin/messages');
      if (res.status === 401) {
        setIsAuthenticated(false);
        return;
      }
      const data = await res.json();
      if (data.success && Array.isArray(data.messages)) {
        setMessages(data.messages);
      }
    } catch (err: any) {
      console.error('Failed to load contact messages:', err);
    } finally {
      setIsLoadingMessages(false);
    }
  }, []);

  const checkAuthSession = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/auth');
      const data = await res.json();
      setIsAuthenticated(Boolean(data.authenticated));
      if (data.authenticated) {
        fetchBookings();
        fetchMessages();
        fetchIntegrations();
      }
    } catch {
      setIsAuthenticated(false);
    }
  }, [fetchBookings, fetchMessages, fetchIntegrations]);

  // Check auth on mount
  useEffect(() => {
    checkAuthSession();
  }, [checkAuthSession]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsLoggingIn(true);

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authEmail, password: authPassword }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setAuthError(data.error || 'Invalid credentials. Please verify your admin email and password.');
        setIsLoggingIn(false);
        return;
      }

      setIsAuthenticated(true);
      fetchBookings();
      fetchMessages();
      fetchIntegrations();
    } catch (err: any) {
      setAuthError(err.message || 'Login failed. Please try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth', { method: 'DELETE' });
    } finally {
      setIsAuthenticated(false);
      setBookings([]);
      setMessages([]);
    }
  };

  const handleAccept = async (booking: BookingRecord) => {
    if (!confirm(`Confirm and schedule session with ${booking.client_name}?\n\nThis will verify availability, create a Google Calendar event with Google Meet, and send confirmation to ${booking.client_email}.`)) {
      return;
    }

    setProcessingId(booking.id);
    setActionError('');
    setActionSuccess('');

    try {
      const res = await fetch(`/api/admin/bookings/${booking.id}/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: 'Accepted via Admin Dashboard' }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setActionError(data.error || 'Failed to accept booking. Required calendar or confirmation steps encountered an error.');
        return;
      }

      const hasMeet = Boolean(data.booking?.google_meet_link);
      const emailProv = integrations?.emailProvider?.active === 'gmail' ? 'Gmail' : integrations?.emailProvider?.active === 'resend' ? 'Resend' : 'Email';
      const meetMsg = hasMeet ? 'Google Meet link attached' : 'Calendar event scheduled';
      setActionSuccess(`Booking ${booking.booking_reference} confirmed! ${meetMsg} and client notified via ${emailProv}.`);
      await fetchBookings();
    } catch (err: any) {
      setActionError(err.message || 'An unexpected error occurred while accepting booking.');
    } finally {
      setProcessingId(null);
    }
  };

  const openDeclineModal = (booking: BookingRecord) => {
    setDeclineTarget(booking);
    setDeclineReason('');
  };

  const confirmDecline = async () => {
    if (!declineTarget) return;

    setProcessingId(declineTarget.id);
    setActionError('');
    setActionSuccess('');

    try {
      const res = await fetch(`/api/admin/bookings/${declineTarget.id}/decline`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: declineReason }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setActionError(data.error || 'Failed to decline booking.');
        return;
      }

      setActionSuccess(`Booking ${declineTarget.booking_reference} marked as declined. Client has been notified.`);
      setDeclineTarget(null);
      await fetchBookings();
    } catch (err: any) {
      setActionError(err.message || 'An unexpected error occurred while declining booking.');
    } finally {
      setProcessingId(null);
    }
  };

  // Filter and search
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchesTab = activeTab === 'all' ? true : b.status === activeTab;
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        b.client_name.toLowerCase().includes(q) ||
        b.client_email.toLowerCase().includes(q) ||
        b.booking_reference.toLowerCase().includes(q) ||
        (b.client_company && b.client_company.toLowerCase().includes(q));

      return matchesTab && matchesQuery;
    });
  }, [bookings, activeTab, searchQuery]);

  // Tab counts
  const counts = useMemo(() => {
    return {
      all: bookings.length,
      pending: bookings.filter((b) => b.status === 'pending').length,
      confirmed: bookings.filter((b) => b.status === 'confirmed').length,
      declined: bookings.filter((b) => b.status === 'declined').length,
    };
  }, [bookings]);

  // Messages Filter & counts
  const filteredMessages = useMemo(() => {
    return messages.filter((m) => {
      const matchesTab = messagesTab === 'all' ? true : m.status === messagesTab;
      const q = messageSearchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        m.email.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q);

      return matchesTab && matchesQuery;
    });
  }, [messages, messagesTab, messageSearchQuery]);

  const messageCounts = useMemo(() => {
    return {
      all: messages.length,
      new: messages.filter((m) => m.status === 'new').length,
      read: messages.filter((m) => m.status === 'read').length,
      replied: messages.filter((m) => m.status === 'replied').length,
    };
  }, [messages]);

  const unreadMessagesCount = messageCounts.new;

  const handleUpdateMessageStatus = async (id: string, newStatus: 'new' | 'read' | 'replied') => {
    setUpdatingMessageId(id);
    setActionError('');
    setActionSuccess('');
    try {
      const res = await fetch('/api/admin/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setMessages((prev) =>
          prev.map((m) => (m.id === id ? { ...m, status: newStatus } : m))
        );
        setActionSuccess(`Message marked as ${newStatus}.`);
      } else {
        setActionError(data.error || 'Failed to update message status.');
      }
    } catch (err: any) {
      setActionError('Network error updating message status.');
    } finally {
      setUpdatingMessageId(null);
    }
  };

  const formatDisplayTime = (isoString: string, timeZone: string) => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        timeZoneName: 'short',
        timeZone: timeZone || 'UTC',
      }).format(new Date(isoString));
    } catch {
      return isoString;
    }
  };

  // --------------------------------------------------------------------------
  // Loading State
  // --------------------------------------------------------------------------
  if (isAuthenticated === null) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#050308', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a855f7' }}>
        <RefreshCw size={28} className="animate-spin" />
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // Login Gate Screen
  // --------------------------------------------------------------------------
  if (!isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#050308', color: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', fontFamily: 'var(--font-sans)' }}>
        <div style={{ width: '100%', maxWidth: '440px', backgroundColor: 'rgba(14, 10, 22, 0.95)', border: '1px solid rgba(168, 85, 247, 0.3)', borderRadius: '24px', padding: '2.5rem', boxShadow: '0 25px 60px rgba(0, 0, 0, 0.8), 0 0 35px rgba(168, 85, 247, 0.15)', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'rgba(168, 85, 247, 0.15)', border: '1px solid rgba(192, 132, 252, 0.4)', color: '#c084fc', marginBottom: '1.5rem' }}>
            <Lock size={26} />
          </div>

          <h1 style={{ fontSize: '1.6rem', fontWeight: 700, margin: '0 0 0.5rem', letterSpacing: '-0.02em', color: '#ffffff' }}>
            Kryptic Studio Portal
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'rgba(255, 255, 255, 0.6)', margin: '0 0 2rem' }}>
            Private administrative access for booking approvals and calendar synchronization.
          </p>

          {authError && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', borderRadius: '12px', backgroundColor: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.4)', color: '#fca5a5', fontSize: '0.82rem', marginBottom: '1.5rem', textAlign: 'left' }}>
              <AlertCircle size={16} className="shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} style={{ textAlign: 'left' }}>
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'rgba(255, 255, 255, 0.85)', marginBottom: '0.4rem' }}>
                Admin Email
              </label>
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="admin@kryptic.studio"
                style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '12px', backgroundColor: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.12)', color: '#ffffff', fontSize: '0.9rem', outline: 'none' }}
              />
            </div>

            <div style={{ marginBottom: '1.75rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'rgba(255, 255, 255, 0.85)', marginBottom: '0.4rem' }}>
                Secure Password
              </label>
              <input
                type="password"
                required
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="••••••••••••"
                style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '12px', backgroundColor: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.12)', color: '#ffffff', fontSize: '0.9rem', outline: 'none' }}
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              style={{ width: '100%', padding: '0.85rem', borderRadius: '9999px', background: 'linear-gradient(135deg, #e9d5ff 0%, #c084fc 35%, #9333ea 80%, #7e22ce 100%)', color: '#0e0416', fontWeight: 700, fontSize: '0.92rem', border: 'none', cursor: isLoggingIn ? 'not-allowed' : 'pointer', boxShadow: '0 0 25px rgba(168, 85, 247, 0.6)' }}
            >
              {isLoggingIn ? 'Authenticating...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div style={{ marginTop: '2rem', fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.4)' }}>
            <Link href="/" style={{ color: '#c084fc', textDecoration: 'none' }}>
              &larr; Return to Studio Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // Authenticated Admin Dashboard
  // --------------------------------------------------------------------------
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#050308', color: '#f8fafc', fontFamily: 'var(--font-sans)', position: 'relative' }}>
      {/* Top Navbar */}
      <header style={{ position: 'sticky', top: 0, zIndex: 50, backgroundColor: 'rgba(10, 8, 16, 0.92)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', padding: '1rem 2rem' }}>
        <div style={{ maxWidth: '1300px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem', textDecoration: 'none', color: '#ffffff' }}>
              <KsLogo size={28} />
              <span style={{ fontWeight: 700, fontSize: '1.1rem', letterSpacing: '-0.02em' }}>
                kryptic<span style={{ fontFamily: 'var(--font-serif)', color: '#c084fc' }}>.Studio</span>
              </span>
            </Link>
            <span style={{ padding: '0.25rem 0.65rem', borderRadius: '9999px', backgroundColor: 'rgba(168, 85, 247, 0.12)', border: '1px solid rgba(192, 132, 252, 0.3)', color: '#c084fc', fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Operations Admin
            </span>

            {/* Live Integration Status Badges */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.2rem 0.55rem',
                  borderRadius: '9999px',
                  backgroundColor: integrations?.googleCalendar?.configured ? 'rgba(16, 185, 129, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                  border: `1px solid ${integrations?.googleCalendar?.configured ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`,
                  color: integrations?.googleCalendar?.configured ? '#34d399' : '#fbbf24',
                  fontSize: '0.68rem',
                  fontWeight: 600,
                }}
                title={integrations?.googleCalendar?.configured ? `Connected to Calendar: ${integrations.googleCalendar.calendarId}` : 'Google Calendar credentials missing in .env.local'}
              >
                <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: integrations?.googleCalendar?.configured ? '#10b981' : '#f59e0b' }} />
                <span>{integrations?.googleCalendar?.configured ? 'Google Calendar: Live' : 'Calendar: Unconfigured'}</span>
              </span>

              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.2rem 0.55rem',
                  borderRadius: '9999px',
                  backgroundColor: integrations?.emailProvider?.active === 'gmail' ? 'rgba(16, 185, 129, 0.12)' : integrations?.emailProvider?.active === 'resend' ? 'rgba(168, 85, 247, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                  border: `1px solid ${integrations?.emailProvider?.active === 'gmail' ? 'rgba(16, 185, 129, 0.3)' : integrations?.emailProvider?.active === 'resend' ? 'rgba(168, 85, 247, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`,
                  color: integrations?.emailProvider?.active === 'gmail' ? '#34d399' : integrations?.emailProvider?.active === 'resend' ? '#c084fc' : '#fbbf24',
                  fontSize: '0.68rem',
                  fontWeight: 600,
                }}
                title={integrations?.emailProvider?.active === 'gmail' ? `Sending via Gmail OAuth (${integrations.gmail?.sender})` : 'No live email service active'}
              >
                <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: integrations?.emailProvider?.active === 'gmail' ? '#10b981' : integrations?.emailProvider?.active === 'resend' ? '#a855f7' : '#f59e0b' }} />
                <span>
                  {integrations?.emailProvider?.active === 'gmail'
                    ? 'Gmail API: Active'
                    : integrations?.emailProvider?.active === 'resend'
                    ? 'Resend: Fallback'
                    : 'Email: Mock Mode'}
                </span>
              </span>

              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.2rem 0.55rem',
                  borderRadius: '9999px',
                  backgroundColor: integrations?.supabase?.configured ? 'rgba(16, 185, 129, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                  border: `1px solid ${integrations?.supabase?.configured ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`,
                  color: integrations?.supabase?.configured ? '#34d399' : '#fbbf24',
                  fontSize: '0.68rem',
                  fontWeight: 600,
                }}
                title={integrations?.supabase?.configured ? 'Connected to Supabase PostgreSQL' : 'Using in-memory test store'}
              >
                <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: integrations?.supabase?.configured ? '#10b981' : '#f59e0b' }} />
                <span>{integrations?.supabase?.configured ? 'Supabase DB' : 'Memory DB'}</span>
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              onClick={() => {
                fetchBookings();
                fetchMessages();
                fetchIntegrations();
              }}
              disabled={isLoadingBookings || isLoadingMessages}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.5rem 0.9rem', borderRadius: '8px', backgroundColor: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#ffffff', fontSize: '0.82rem', cursor: 'pointer' }}
            >
              <RefreshCw size={14} className={isLoadingBookings || isLoadingMessages ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>

            <button
              onClick={handleLogout}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.5rem 0.9rem', borderRadius: '8px', backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)', color: '#fca5a5', fontSize: '0.82rem', cursor: 'pointer' }}
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main style={{ maxWidth: '1300px', margin: '0 auto', padding: '2rem 1.5rem' }}>
        {/* Banner Alerts */}
        {actionSuccess && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.25rem', borderRadius: '12px', backgroundColor: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.35)', color: '#6ee7b7', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <CheckCircle2 size={18} className="shrink-0" />
              <span>{actionSuccess}</span>
            </div>
            <button onClick={() => setActionSuccess('')} style={{ background: 'none', border: 'none', color: '#6ee7b7', cursor: 'pointer' }}>✕</button>
          </div>
        )}

        {actionError && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.25rem', borderRadius: '12px', backgroundColor: 'rgba(239, 68, 68, 0.14)', border: '1px solid rgba(239, 68, 68, 0.4)', color: '#fca5a5', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <AlertCircle size={18} className="shrink-0" />
              <span>{actionError}</span>
            </div>
            <button onClick={() => setActionError('')} style={{ background: 'none', border: 'none', color: '#fca5a5', cursor: 'pointer' }}>✕</button>
          </div>
        )}

        {/* Bookings View Section */}
        {activeSection === 'bookings' && (
          <div>
            {/* Stats Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
              <div style={{ backgroundColor: 'rgba(14, 10, 22, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '1.25rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.5)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Pending Reviews</div>
                <div style={{ fontSize: '2rem', fontWeight: 700, color: '#f59e0b', marginTop: '0.25rem' }}>{counts.pending}</div>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.4)', marginTop: '0.2rem' }}>Awaiting studio confirmation</div>
              </div>

              <div style={{ backgroundColor: 'rgba(14, 10, 22, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '1.25rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.5)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Confirmed Sessions</div>
                <div style={{ fontSize: '2rem', fontWeight: 700, color: '#10b981', marginTop: '0.25rem' }}>{counts.confirmed}</div>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.4)', marginTop: '0.2rem' }}>Scheduled on Google Calendar</div>
              </div>

              <div style={{ backgroundColor: 'rgba(14, 10, 22, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '1.25rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.5)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Total Submissions</div>
                <div style={{ fontSize: '2rem', fontWeight: 700, color: '#c084fc', marginTop: '0.25rem' }}>{counts.all}</div>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.4)', marginTop: '0.2rem' }}>Lifetime requests recorded</div>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div style={{ backgroundColor: 'rgba(14, 10, 22, 0.8)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
              {/* Status Tabs */}
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {[
                  { id: 'pending', label: 'Pending', count: counts.pending, color: '#f59e0b' },
                  { id: 'confirmed', label: 'Confirmed', count: counts.confirmed, color: '#10b981' },
                  { id: 'declined', label: 'Declined', count: counts.declined, color: '#ef4444' },
                  { id: 'all', label: 'All Requests', count: counts.all, color: '#c084fc' },
                ].map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.45rem 0.9rem',
                        borderRadius: '8px',
                        backgroundColor: active ? 'rgba(168, 85, 247, 0.18)' : 'transparent',
                        border: active ? '1px solid rgba(192, 132, 252, 0.4)' : '1px solid transparent',
                        color: active ? '#ffffff' : 'rgba(255, 255, 255, 0.65)',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 150ms ease',
                      }}
                    >
                      <span>{tab.label}</span>
                      <span style={{ fontSize: '0.72rem', padding: '1px 6px', borderRadius: '9999px', backgroundColor: active ? tab.color : 'rgba(255, 255, 255, 0.1)', color: active ? '#000000' : '#ffffff', fontWeight: 700 }}>
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Search Field */}
              <div style={{ position: 'relative', minWidth: '260px' }}>
                <Search size={14} style={{ position: 'absolute', left: '10px', top: '12px', color: 'rgba(255, 255, 255, 0.4)' }} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by name, email, ref..."
                  style={{ width: '100%', padding: '0.55rem 0.9rem 0.55rem 2rem', borderRadius: '8px', backgroundColor: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#ffffff', fontSize: '0.82rem', outline: 'none' }}
                />
              </div>
            </div>

            {/* Bookings List */}
            {filteredBookings.length === 0 ? (
              <div style={{ backgroundColor: 'rgba(14, 10, 22, 0.6)', border: '1px dashed rgba(255, 255, 255, 0.12)', borderRadius: '16px', padding: '3.5rem', textAlign: 'center', color: 'rgba(255, 255, 255, 0.5)' }}>
                <Calendar size={36} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                <div style={{ fontSize: '1rem', fontWeight: 600, color: '#ffffff' }}>No bookings found</div>
                <div style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}>
                  {searchQuery ? 'Try adjusting your search filter.' : `No ${activeTab} booking requests at this time.`}
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {filteredBookings.map((booking) => {
                  const isProcessing = processingId === booking.id;
                  return (
                    <div
                      key={booking.id}
                      style={{
                        backgroundColor: 'rgba(14, 10, 22, 0.85)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '16px',
                        padding: '1.25rem 1.5rem',
                        transition: 'border-color 180ms ease',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                        {/* Left: Client & Schedule Info */}
                        <div style={{ flex: '1 1 320px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.4rem' }}>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', fontWeight: 700, padding: '2px 8px', borderRadius: '6px', backgroundColor: 'rgba(255, 255, 255, 0.06)', color: '#c084fc' }}>
                              {booking.booking_reference}
                            </span>

                            {booking.status === 'pending' && (
                              <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: '9999px', backgroundColor: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
                                ● Pending Review
                              </span>
                            )}
                            {booking.status === 'confirmed' && (
                              <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: '9999px', backgroundColor: 'rgba(168, 85, 247, 0.15)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                                ✓ Confirmed
                              </span>
                            )}
                            {booking.status === 'declined' && (
                              <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: '9999px', backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                                ✕ Declined
                              </span>
                            )}
                          </div>

                          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 0.3rem', color: '#ffffff' }}>
                            {booking.client_name}
                            {booking.client_company && (
                              <span style={{ fontSize: '0.9rem', fontWeight: 400, color: 'rgba(255, 255, 255, 0.6)', marginLeft: '0.5rem' }}>
                                &bull; {booking.client_company}
                              </span>
                            )}
                          </h3>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', fontSize: '0.82rem', color: 'rgba(255, 255, 255, 0.65)', flexWrap: 'wrap' }}>
                            <span>
                              <strong style={{ color: '#ffffff' }}>Email:</strong>{' '}
                              <a href={`mailto:${booking.client_email}`} style={{ color: '#c084fc', textDecoration: 'none' }}>
                                {booking.client_email}
                              </a>
                            </span>
                            <span>
                              <strong style={{ color: '#ffffff' }}>Requested Time:</strong> {formatDisplayTime(booking.start_time, booking.timezone)}
                            </span>
                            <span>
                              <strong style={{ color: '#ffffff' }}>Duration:</strong> {booking.duration_minutes} min
                            </span>
                          </div>

                          <div style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.8)', backgroundColor: 'rgba(255, 255, 255, 0.02)', padding: '0.65rem 0.9rem', borderRadius: '8px', borderLeft: '2px solid rgba(168, 85, 247, 0.5)' }}>
                            <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.45)', display: 'block', marginBottom: '2px' }}>Topic / Purpose</span>
                            {booking.purpose}
                          </div>

                          {booking.google_meet_link && (
                            <div style={{ marginTop: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
                              <Video size={14} color="#10b981" />
                              <span style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Google Meet:</span>
                              <a href={booking.google_meet_link} target="_blank" rel="noopener noreferrer" style={{ color: '#34d399', textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                                {booking.google_meet_link} <ExternalLink size={12} />
                              </a>
                            </div>
                          )}

                          {booking.status === 'confirmed' && booking.google_calendar_event_id && (
                            <div style={{ marginTop: '0.45rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: '#a7f3d0' }}>
                              <CheckCircle2 size={13} color="#10b981" />
                              <span>Synced to Google Calendar</span>
                              {booking.client_notified_at && (
                                <span style={{ color: 'rgba(255, 255, 255, 0.5)' }}>&bull; Client notified</span>
                              )}
                            </div>
                          )}

                          {booking.status === 'declined' && booking.decline_reason && (
                            <div style={{ marginTop: '0.45rem', fontSize: '0.78rem', color: '#fca5a5' }}>
                              <strong>Decline note:</strong> {booking.decline_reason}
                            </div>
                          )}
                        </div>

                        {/* Right: Actions */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                          <button
                            onClick={() => setInspectBooking(booking)}
                            style={{ padding: '0.45rem 0.85rem', borderRadius: '8px', backgroundColor: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.8rem', cursor: 'pointer' }}
                          >
                            Inspect Details
                          </button>

                          {booking.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleAccept(booking)}
                                disabled={isProcessing}
                                style={{
                                  padding: '0.55rem 1.15rem',
                                  borderRadius: '8px',
                                  backgroundColor: '#10b981',
                                  color: '#052e16',
                                  fontSize: '0.82rem',
                                  fontWeight: 700,
                                  border: 'none',
                                  cursor: isProcessing ? 'not-allowed' : 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '0.4rem',
                                }}
                              >
                                <CheckCircle2 size={15} />
                                <span>{isProcessing ? 'Processing...' : 'Accept & Schedule'}</span>
                              </button>

                              <button
                                onClick={() => openDeclineModal(booking)}
                                disabled={isProcessing}
                                style={{
                                  padding: '0.55rem 0.95rem',
                                  borderRadius: '8px',
                                  backgroundColor: 'rgba(239, 68, 68, 0.12)',
                                  border: '1px solid rgba(239, 68, 68, 0.3)',
                                  color: '#f87171',
                                  fontSize: '0.82rem',
                                  fontWeight: 600,
                                  cursor: isProcessing ? 'not-allowed' : 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '0.4rem',
                                }}
                              >
                                <XCircle size={15} />
                                <span>Decline</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Direct Contact Messages View Section */}
        {activeSection === 'messages' && (
          <div>
            {/* Messages Stats Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
              <div style={{ backgroundColor: 'rgba(14, 10, 22, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '1.25rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.5)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>New / Unread</div>
                <div style={{ fontSize: '2rem', fontWeight: 700, color: '#a855f7', marginTop: '0.25rem' }}>{messageCounts.new}</div>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.4)', marginTop: '0.2rem' }}>Direct commissions awaiting reply</div>
              </div>

              <div style={{ backgroundColor: 'rgba(14, 10, 22, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '1.25rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.5)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Replied</div>
                <div style={{ fontSize: '2rem', fontWeight: 700, color: '#10b981', marginTop: '0.25rem' }}>{messageCounts.replied}</div>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.4)', marginTop: '0.2rem' }}>Responses sent to visitors</div>
              </div>

              <div style={{ backgroundColor: 'rgba(14, 10, 22, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '1.25rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.5)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Total Inquiries</div>
                <div style={{ fontSize: '2rem', fontWeight: 700, color: '#c084fc', marginTop: '0.25rem' }}>{messageCounts.all}</div>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.4)', marginTop: '0.2rem' }}>Lifetime contact messages</div>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div style={{ backgroundColor: 'rgba(14, 10, 22, 0.8)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {[
                  { id: 'all', label: 'All Messages', count: messageCounts.all, color: '#c084fc' },
                  { id: 'new', label: 'New / Unread', count: messageCounts.new, color: '#a855f7' },
                  { id: 'read', label: 'Read', count: messageCounts.read, color: '#94a3b8' },
                  { id: 'replied', label: 'Replied', count: messageCounts.replied, color: '#10b981' },
                ].map((tab) => {
                  const active = messagesTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setMessagesTab(tab.id as any)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.45rem 0.9rem',
                        borderRadius: '8px',
                        backgroundColor: active ? 'rgba(168, 85, 247, 0.18)' : 'transparent',
                        border: active ? '1px solid rgba(192, 132, 252, 0.4)' : '1px solid transparent',
                        color: active ? '#ffffff' : 'rgba(255, 255, 255, 0.65)',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 150ms ease',
                      }}
                    >
                      <span>{tab.label}</span>
                      <span style={{ fontSize: '0.72rem', padding: '1px 6px', borderRadius: '9999px', backgroundColor: active ? tab.color : 'rgba(255, 255, 255, 0.1)', color: active ? '#000000' : '#ffffff', fontWeight: 700 }}>
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Search Field */}
              <div style={{ position: 'relative', minWidth: '260px' }}>
                <Search size={14} style={{ position: 'absolute', left: '10px', top: '12px', color: 'rgba(255, 255, 255, 0.4)' }} />
                <input
                  type="text"
                  value={messageSearchQuery}
                  onChange={(e) => setMessageSearchQuery(e.target.value)}
                  placeholder="Filter messages by email or content..."
                  style={{ width: '100%', padding: '0.55rem 0.9rem 0.55rem 2rem', borderRadius: '8px', backgroundColor: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#ffffff', fontSize: '0.82rem', outline: 'none' }}
                />
              </div>
            </div>

            {/* Message Cards List */}
            {isLoadingMessages ? (
              <div style={{ textAlign: 'center', padding: '4rem 0', color: 'rgba(255, 255, 255, 0.5)' }}>
                <RefreshCw size={24} className="animate-spin" style={{ margin: '0 auto 0.75rem' }} />
                <p style={{ fontSize: '0.9rem' }}>Loading contact messages...</p>
              </div>
            ) : filteredMessages.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '4rem 2rem', backgroundColor: 'rgba(14, 10, 22, 0.4)', borderRadius: '16px', border: '1px dashed rgba(255, 255, 255, 0.1)' }}>
                <Mail size={32} style={{ margin: '0 auto 0.75rem', color: 'rgba(255, 255, 255, 0.3)' }} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#ffffff', marginBottom: '0.35rem' }}>No Messages Found</h3>
                <p style={{ fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.5)', maxWidth: '400px', margin: '0 auto' }}>
                  {messageSearchQuery ? 'No messages match your search criteria.' : 'Direct inquiries submitted via the commissions modal will appear here.'}
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {filteredMessages.map((msg) => {
                  const formattedDate = new Date(msg.created_at).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  });
                  const isNew = msg.status === 'new';
                  const isUpdating = updatingMessageId === msg.id;

                  return (
                    <div
                      key={msg.id}
                      style={{
                        backgroundColor: isNew ? 'rgba(168, 85, 247, 0.04)' : 'rgba(14, 10, 22, 0.75)',
                        border: isNew ? '1px solid rgba(168, 85, 247, 0.35)' : '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '16px',
                        padding: '1.5rem',
                        boxShadow: isNew ? '0 4px 20px rgba(168, 85, 247, 0.08)' : 'none',
                        transition: 'all 200ms ease',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#ffffff', fontWeight: 600, fontSize: '0.95rem' }}>
                              <Mail size={15} color="#c084fc" />
                              <a href={`mailto:${msg.email}`} style={{ color: '#ffffff', textDecoration: 'none' }}>
                                {msg.email}
                              </a>
                            </span>

                            {/* Status badge */}
                            <span
                              style={{
                                padding: '0.2rem 0.55rem',
                                borderRadius: '9999px',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.06em',
                                backgroundColor: isNew ? 'rgba(168, 85, 247, 0.15)' : msg.status === 'replied' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(148, 163, 184, 0.15)',
                                border: `1px solid ${isNew ? 'rgba(192, 132, 252, 0.4)' : msg.status === 'replied' ? 'rgba(16, 185, 129, 0.4)' : 'rgba(148, 163, 184, 0.3)'}`,
                                color: isNew ? '#c084fc' : msg.status === 'replied' ? '#34d399' : '#94a3b8',
                              }}
                            >
                              {msg.status === 'new' ? '• New / Unread' : msg.status}
                            </span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'rgba(255, 255, 255, 0.45)', fontSize: '0.78rem', marginTop: '0.35rem' }}>
                            <Clock size={12} />
                            <span>Received {formattedDate}</span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                          {/* Reply in Gmail */}
                          <a
                            href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(msg.email)}&su=${encodeURIComponent('Re: your message to Kryptic.studio')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.4rem',
                              padding: '0.45rem 0.95rem',
                              borderRadius: '8px',
                              backgroundColor: '#a855f7',
                              color: '#ffffff',
                              textDecoration: 'none',
                              fontSize: '0.82rem',
                              fontWeight: 600,
                              transition: 'all 180ms ease',
                              boxShadow: '0 2px 10px rgba(168, 85, 247, 0.3)',
                            }}
                          >
                            <ExternalLink size={13} />
                            <span>Reply via Gmail</span>
                          </a>

                          {/* Status toggle buttons */}
                          {msg.status !== 'replied' && (
                            <button
                              onClick={() => handleUpdateMessageStatus(msg.id, 'replied')}
                              disabled={isUpdating}
                              style={{
                                padding: '0.45rem 0.85rem',
                                borderRadius: '8px',
                                backgroundColor: 'rgba(16, 185, 129, 0.12)',
                                border: '1px solid rgba(16, 185, 129, 0.3)',
                                color: '#34d399',
                                fontSize: '0.8rem',
                                fontWeight: 600,
                                cursor: isUpdating ? 'not-allowed' : 'pointer',
                              }}
                            >
                              Mark as Replied
                            </button>
                          )}

                          {msg.status === 'new' ? (
                            <button
                              onClick={() => handleUpdateMessageStatus(msg.id, 'read')}
                              disabled={isUpdating}
                              style={{
                                padding: '0.45rem 0.85rem',
                                borderRadius: '8px',
                                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(255, 255, 255, 0.12)',
                                color: 'rgba(255, 255, 255, 0.8)',
                                fontSize: '0.8rem',
                                cursor: isUpdating ? 'not-allowed' : 'pointer',
                              }}
                            >
                              Mark as Read
                            </button>
                          ) : (
                            <button
                              onClick={() => handleUpdateMessageStatus(msg.id, 'new')}
                              disabled={isUpdating}
                              style={{
                                padding: '0.45rem 0.85rem',
                                borderRadius: '8px',
                                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(255, 255, 255, 0.12)',
                                color: 'rgba(255, 255, 255, 0.7)',
                                fontSize: '0.8rem',
                                cursor: isUpdating ? 'not-allowed' : 'pointer',
                              }}
                            >
                              Mark as Unread
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Message Content */}
                      <div
                        style={{
                          backgroundColor: 'rgba(0, 0, 0, 0.25)',
                          border: '1px solid rgba(255, 255, 255, 0.05)',
                          borderRadius: '10px',
                          padding: '1rem 1.15rem',
                          color: '#f5f5f7',
                          fontSize: '0.9rem',
                          lineHeight: 1.6,
                          whiteSpace: 'pre-wrap',
                          fontFamily: 'var(--font-sans)',
                          wordBreak: 'break-word',
                        }}
                      >
                        {msg.message}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Decline Reason Modal */}
      {declineTarget && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, backgroundColor: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div style={{ width: '100%', maxWidth: '480px', backgroundColor: '#0e0a16', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '20px', padding: '2rem', boxShadow: '0 25px 60px rgba(0,0,0,0.9)' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, margin: '0 0 0.5rem', color: '#ffffff' }}>
              Decline Booking Request
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.65)', margin: '0 0 1.25rem' }}>
              Decline request for <strong style={{ color: '#ffffff' }}>{declineTarget.client_name}</strong> ({declineTarget.booking_reference}). An automated notification email will be sent to the client.
            </p>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'rgba(255, 255, 255, 0.8)', marginBottom: '0.4rem' }}>
                Note to Client (Optional)
              </label>
              <textarea
                rows={3}
                value={declineReason}
                onChange={(e) => setDeclineReason(e.target.value)}
                placeholder="e.g., We are fully committed on production shoots during this window..."
                style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', backgroundColor: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.12)', color: '#ffffff', fontSize: '0.85rem', outline: 'none', resize: 'vertical' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => setDeclineTarget(null)}
                style={{ padding: '0.6rem 1.1rem', borderRadius: '8px', backgroundColor: 'transparent', border: '1px solid rgba(255, 255, 255, 0.15)', color: '#ffffff', fontSize: '0.82rem', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDecline}
                style={{ padding: '0.6rem 1.2rem', borderRadius: '8px', backgroundColor: '#ef4444', color: '#ffffff', fontSize: '0.82rem', fontWeight: 700, border: 'none', cursor: 'pointer' }}
              >
                Confirm Decline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inspect Modal */}
      {inspectBooking && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, backgroundColor: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div style={{ width: '100%', maxWidth: '600px', backgroundColor: '#0e0a16', border: '1px solid rgba(168, 85, 247, 0.3)', borderRadius: '20px', padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: '#ffffff' }}>
                Booking Details &bull; {inspectBooking.booking_reference}
              </h3>
              <button onClick={() => setInspectBooking(null)} style={{ background: 'none', border: 'none', color: '#ffffff', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            <pre style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)', padding: '1rem', borderRadius: '10px', fontSize: '0.75rem', color: '#c084fc', overflowX: 'auto', fontFamily: 'monospace' }}>
              {JSON.stringify(inspectBooking, null, 2)}
            </pre>

            <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
              <button
                onClick={() => setInspectBooking(null)}
                style={{ padding: '0.5rem 1.25rem', borderRadius: '8px', backgroundColor: 'rgba(255, 255, 255, 0.08)', color: '#ffffff', border: 'none', cursor: 'pointer', fontSize: '0.82rem' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
