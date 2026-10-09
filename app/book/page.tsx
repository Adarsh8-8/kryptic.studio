'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { KsLogo } from '@/components/ui/KsLogo';
import ShaderBackground from '@/components/ui/shader-background';
import WheelTimePicker from '@/components/ui/WheelTimePicker';
import { ShinyButton } from '@/components/ui/shiny-button';
import {
  Clock,
  MessageSquare,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Sparkles,
  User,
  Mail,
  Building,
  CalendarPlus,
  Loader2,
  AlertCircle,
  Globe,
} from 'lucide-react';

type DurationOption = 10 | 15 | 20 | 30 | 45 | 60;

const DURATION_OPTIONS: DurationOption[] = [10, 15, 20, 30, 45, 60];

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function BookMeetingPage() {
  const today = useMemo(() => new Date(), []);
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  // Client-detected timezone
  const [clientTimezone, setClientTimezone] = useState<string>('UTC');
  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) setClientTimezone(tz);
    } catch {
      setClientTimezone('UTC');
    }
  }, []);

  // Availability / conflict tracking
  const [busyIntervals, setBusyIntervals] = useState<{ start: string; end: string }[]>([]);
  const [isLoadingAvailability, setIsLoadingAvailability] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Booking state
  const [selectedDate, setSelectedDate] = useState<Date | null>(() => {
    // Default to tomorrow
    const nextDay = new Date(today);
    nextDay.setDate(today.getDate() + 1);
    return nextDay;
  });
  const [selectedHour, setSelectedHour] = useState<string>('10');
  const [selectedMinute, setSelectedMinute] = useState<string>('30');
  const [selectedPeriod, setSelectedPeriod] = useState<'AM' | 'PM'>('AM');
  const [step, setStep] = useState<'datetime' | 'details' | 'confirmed'>('datetime');

  const selectedTime = useMemo(
    () => `${selectedHour}:${selectedMinute} ${selectedPeriod}`,
    [selectedHour, selectedMinute, selectedPeriod]
  );

  // Form details
  const [purpose, setPurpose] = useState('');
  const [duration, setDuration] = useState<DurationOption>(30);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [formError, setFormError] = useState('');
  const [confirmedBookingId, setConfirmedBookingId] = useState('');

  // Calendar calculations
  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    // Day of week for 1st day (0 = Sun, 1 = Mon ... adjust to Mon = 0)
    let startDayOfWeek = firstDayOfMonth.getDay() - 1;
    if (startDayOfWeek === -1) startDayOfWeek = 6;

    const daysInMonth = lastDayOfMonth.getDate();
    const days: (number | null)[] = [];

    // Empty leading slots
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(null);
    }

    // Days in current month
    for (let d = 1; d <= daysInMonth; d++) {
      days.push(d);
    }

    return days;
  }, [year, month]);

  const handlePrevMonth = () => {
    const newDate = new Date(year, month - 1, 1);
    const minMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    if (newDate >= minMonth) {
      setCurrentMonthDate(newDate);
    }
  };

  const handleNextMonth = () => {
    setCurrentMonthDate(new Date(year, month + 1, 1));
  };

  const isDateDisabled = (day: number) => {
    const checkDate = new Date(year, month, day);
    const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return checkDate < todayMidnight;
  };

  const isDateSelected = (day: number) => {
    if (!selectedDate) return false;
    return (
      selectedDate.getFullYear() === year &&
      selectedDate.getMonth() === month &&
      selectedDate.getDate() === day
    );
  };

  const handleSelectDay = (day: number) => {
    if (isDateDisabled(day)) return;
    setSelectedDate(new Date(year, month, day));
  };

  const formattedSelectedDate = useMemo(() => {
    if (!selectedDate) return '';
    return selectedDate.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, [selectedDate]);

  const formattedSelectedDateLong = useMemo(() => {
    if (!selectedDate) return '';
    return selectedDate.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }, [selectedDate]);

  // Fetch busy slots whenever the selected date or timezone changes
  useEffect(() => {
    if (!selectedDate) return;
    const y = selectedDate.getFullYear();
    const m = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const d = String(selectedDate.getDate()).padStart(2, '0');
    const dateStr = `${y}-${m}-${d}`;

    let isMounted = true;
    setIsLoadingAvailability(true);

    fetch(`/api/bookings?date=${dateStr}&timezone=${encodeURIComponent(clientTimezone)}`)
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && Array.isArray(data.busySlots)) {
          setBusyIntervals(data.busySlots);
        }
      })
      .catch((err) => {
        console.warn('Notice: could not load availability slots:', err);
      })
      .finally(() => {
        if (isMounted) setIsLoadingAvailability(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedDate, clientTimezone]);

  // Check if selected time is in the past
  const isSlotInPast = useMemo(() => {
    if (!selectedDate) return false;
    let h = parseInt(selectedHour, 10);
    if (selectedPeriod === 'PM' && h < 12) h += 12;
    if (selectedPeriod === 'AM' && h === 12) h = 0;
    const m = parseInt(selectedMinute, 10);

    const checkDate = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate(),
      h,
      m,
      0,
      0
    );
    return checkDate.getTime() <= Date.now();
  }, [selectedDate, selectedHour, selectedMinute, selectedPeriod]);

  // Check if chosen time slot conflicts with an existing reservation
  const slotConflict = useMemo(() => {
    if (!selectedDate || busyIntervals.length === 0) return false;
    let h = parseInt(selectedHour, 10);
    if (selectedPeriod === 'PM' && h < 12) h += 12;
    if (selectedPeriod === 'AM' && h === 12) h = 0;
    const m = parseInt(selectedMinute, 10);

    const slotStart = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate(),
      h,
      m,
      0,
      0
    );
    const slotEnd = new Date(slotStart.getTime() + duration * 60 * 1000);

    return busyIntervals.some((busy) => {
      const bStart = new Date(busy.start);
      const bEnd = new Date(busy.end);
      return slotStart < bEnd && slotEnd > bStart;
    });
  }, [selectedDate, selectedHour, selectedMinute, selectedPeriod, duration, busyIntervals]);

  const handleProceedToDetails = () => {
    if (!selectedDate || !selectedTime) return;
    if (isSlotInPast) {
      setFormError('The selected time is in the past. Please choose an upcoming time slot.');
      return;
    }
    if (slotConflict) {
      setFormError('The selected time conflicts with an existing studio reservation. Please choose a different time slot.');
      return;
    }
    setFormError('');
    setStep('details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!purpose.trim()) {
      setFormError('Please describe what you would like to discuss.');
      return;
    }
    if (!name.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (!selectedDate) {
      setFormError('Please select a date for your meeting.');
      return;
    }

    let h = parseInt(selectedHour, 10);
    if (selectedPeriod === 'PM' && h < 12) h += 12;
    if (selectedPeriod === 'AM' && h === 12) h = 0;
    const m = parseInt(selectedMinute, 10);

    const scheduledDate = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate(),
      h,
      m,
      0,
      0
    );

    if (scheduledDate.getTime() <= Date.now()) {
      setFormError('The selected time is in the past. Please choose an upcoming time.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_name: name.trim(),
          client_email: email.trim().toLowerCase(),
          client_company: company.trim() || undefined,
          purpose: purpose.trim(),
          duration_minutes: duration,
          start_time: scheduledDate.toISOString(),
          timezone: clientTimezone,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setFormError(data.error || 'Failed to submit booking request. Please choose another time slot or try again.');
        setIsSubmitting(false);
        return;
      }

      const ref = data.booking?.booking_reference || `KS-${Math.floor(100000 + Math.random() * 900000)}`;
      setConfirmedBookingId(ref);
      setStep('confirmed');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Network error occurred while submitting. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#050308',
        color: '#f8fafc',
        fontFamily: 'var(--font-sans)',
        position: 'relative',
        overflowX: 'hidden',
      }}
    >
      {/* Interactive WebGL Shader Background */}
      <ShaderBackground />

      {/* Atmospheric Dark Overlay for Contrast & Readability */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(5, 3, 8, 0.55)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Top Header Bar */}
      <header
        style={{
          position: 'relative',
          zIndex: 20,
          padding: '1.5rem 2rem',
          maxWidth: '1240px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
        }}
      >
        <Link
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.75rem',
            textDecoration: 'none',
            color: '#ffffff',
          }}
        >
          <KsLogo size={30} />
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 600,
              fontSize: '1.15rem',
              letterSpacing: '-0.02em',
              color: '#ffffff',
            }}
          >
            kryptic
            <span
              style={{
                fontFamily: 'var(--font-serif)',
                fontWeight: 600,
                fontSize: '1.25rem',
                color: '#f8fafc',
                marginLeft: '0.1rem',
              }}
            >
              .Studio
            </span>
          </span>
        </Link>

        <Link
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.45rem 1.1rem',
            borderRadius: '9999px',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
            color: 'rgba(255, 255, 255, 0.8)',
            textDecoration: 'none',
            fontSize: '0.82rem',
            fontWeight: 500,
            transition: 'all 200ms ease',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor = 'rgba(192, 132, 252, 0.4)';
            (e.currentTarget as HTMLElement).style.color = '#ffffff';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255, 255, 255, 0.12)';
            (e.currentTarget as HTMLElement).style.color = 'rgba(255, 255, 255, 0.8)';
          }}
        >
          &larr; Return to Studio
        </Link>
      </header>

      {/* Main Container */}
      <main
        style={{
          position: 'relative',
          zIndex: 10,
          maxWidth: '1100px',
          margin: '0 auto',
          padding: 'clamp(2.5rem, 5vw, 4.5rem) 1.5rem',
        }}
      >
        {/* Page Title & Status */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.32rem 1rem',
              borderRadius: '9999px',
              backgroundColor: 'rgba(168, 85, 247, 0.08)',
              border: '1px solid rgba(168, 85, 247, 0.3)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              fontWeight: 600,
              letterSpacing: '0.14em',
              color: '#c084fc',
              textTransform: 'uppercase',
              marginBottom: '1rem',
              maxWidth: '100%',
            }}
          >
            <Sparkles size={13} />
            Big Ideas Deserve Bold Execution.
          </div>

          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2.2rem, 4.2vw, 3.4rem)',
              fontWeight: 700,
              letterSpacing: '-0.03em',
              color: '#ffffff',
              lineHeight: 1.1,
              margin: '0 0 1rem',
            }}
          >
            Schedule a Session
          </h1>

          <p
            style={{
              fontSize: '1rem',
              color: 'rgba(255, 255, 255, 0.65)',
              maxWidth: '54ch',
              margin: '0 auto',
              lineHeight: 1.6,
            }}
          >
            Select a convenient time to discuss your brand vision, production timeline, and visual
            strategy directly with our creative leadership.
          </p>

          {/* Stepper indicator */}
          {step !== 'confirmed' && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '1.25rem',
                marginTop: '2rem',
                padding: '0.5rem 1.25rem',
                borderRadius: '9999px',
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                fontSize: '0.82rem',
              }}
            >
              {/* Step 1: Date & Time */}
              <button
                type="button"
                onClick={() => {
                  if (step !== 'datetime') {
                    setStep('datetime');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                disabled={step === 'datetime'}
                aria-current={step === 'datetime' ? 'step' : undefined}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '9999px',
                  backgroundColor:
                    step === 'datetime'
                      ? 'rgba(168, 85, 247, 0.12)'
                      : 'transparent',
                  border:
                    step === 'datetime'
                      ? '1px solid rgba(192, 132, 252, 0.3)'
                      : '1px solid transparent',
                  color: step === 'datetime' ? '#c084fc' : 'rgba(255, 255, 255, 0.85)',
                  fontWeight: 600,
                  cursor: step !== 'datetime' ? 'pointer' : 'default',
                  transition: 'all 180ms ease',
                  outline: 'none',
                }}
                onMouseEnter={(e) => {
                  if (step !== 'datetime') {
                    e.currentTarget.style.color = '#ffffff';
                    e.currentTarget.style.backgroundColor = 'rgba(168, 85, 247, 0.16)';
                    e.currentTarget.style.borderColor = 'rgba(192, 132, 252, 0.35)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (step !== 'datetime') {
                    e.currentTarget.style.color = 'rgba(255, 255, 255, 0.85)';
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.borderColor = 'transparent';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }
                }}
              >
                <span
                  style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor:
                      step === 'datetime' ? '#9333ea' : 'rgba(168, 85, 247, 0.35)',
                    color: '#ffffff',
                    fontSize: '0.72rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                  }}
                >
                  1
                </span>
                <span>Date &amp; Time</span>
              </button>

              <span style={{ color: 'rgba(255, 255, 255, 0.25)', fontSize: '0.85rem' }}>
                &rarr;
              </span>

              {/* Step 2: Details & Duration */}
              <button
                type="button"
                onClick={() => {
                  if (step !== 'details' && selectedDate && selectedTime) {
                    setStep('details');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                disabled={step === 'details' || !selectedDate || !selectedTime}
                aria-current={step === 'details' ? 'step' : undefined}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '9999px',
                  backgroundColor:
                    step === 'details'
                      ? 'rgba(168, 85, 247, 0.12)'
                      : 'transparent',
                  border:
                    step === 'details'
                      ? '1px solid rgba(192, 132, 252, 0.3)'
                      : '1px solid transparent',
                  color:
                    step === 'details'
                      ? '#c084fc'
                      : selectedDate && selectedTime
                      ? 'rgba(255, 255, 255, 0.75)'
                      : 'rgba(255, 255, 255, 0.35)',
                  fontWeight: step === 'details' ? 600 : 500,
                  cursor:
                    step !== 'details' && selectedDate && selectedTime
                      ? 'pointer'
                      : 'default',
                  transition: 'all 180ms ease',
                  outline: 'none',
                }}
                onMouseEnter={(e) => {
                  if (step !== 'details' && selectedDate && selectedTime) {
                    e.currentTarget.style.color = '#ffffff';
                    e.currentTarget.style.backgroundColor = 'rgba(168, 85, 247, 0.16)';
                    e.currentTarget.style.borderColor = 'rgba(192, 132, 252, 0.35)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (step !== 'details') {
                    e.currentTarget.style.color =
                      selectedDate && selectedTime
                        ? 'rgba(255, 255, 255, 0.75)'
                        : 'rgba(255, 255, 255, 0.35)';
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.borderColor = 'transparent';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }
                }}
              >
                <span
                  style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor:
                      step === 'details'
                        ? '#9333ea'
                        : selectedDate && selectedTime
                        ? 'rgba(255, 255, 255, 0.15)'
                        : 'rgba(255, 255, 255, 0.06)',
                    color: '#ffffff',
                    fontSize: '0.72rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                  }}
                >
                  2
                </span>
                <span>Details &amp; Duration</span>
              </button>
            </div>
          )}
        </div>

        {/* STEP 1: Date & Time Selection */}
        {step === 'datetime' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '2rem',
              backgroundColor: 'rgba(14, 10, 22, 0.75)',
              borderRadius: '24px',
              border: '1px solid rgba(168, 85, 247, 0.22)',
              padding: 'clamp(1.5rem, 3vw, 2.5rem)',
              boxShadow:
                '0 30px 60px rgba(0, 0, 0, 0.7), 0 0 35px rgba(147, 51, 234, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
            }}
          >
            {/* Interactive Calendar Column */}
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1.5rem',
                }}
              >
                <div>
                  <h3
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.25rem',
                      fontWeight: 600,
                      color: '#ffffff',
                      margin: '0 0 0.25rem',
                    }}
                  >
                    Select a Date
                  </h3>
                  <p style={{ fontSize: '0.82rem', color: 'rgba(255, 255, 255, 0.5)', margin: 0 }}>
                    {MONTH_NAMES[month]} {year}
                  </p>
                </div>

                {/* Month switch buttons */}
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    aria-label="Previous month"
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      transition: 'background-color 150ms ease',
                    }}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    aria-label="Next month"
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      transition: 'background-color 150ms ease',
                    }}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              {/* Weekday headers */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(7, 1fr)',
                  gap: '0.35rem',
                  textAlign: 'center',
                  marginBottom: '0.5rem',
                }}
              >
                {DAYS_OF_WEEK.map((dayName) => (
                  <div
                    key={dayName}
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      color: 'rgba(255, 255, 255, 0.4)',
                      padding: '0.25rem 0',
                    }}
                  >
                    {dayName}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(7, 1fr)',
                  gap: '0.4rem',
                }}
              >
                {calendarDays.map((day, idx) => {
                  if (day === null) {
                    return <div key={`empty-${idx}`} style={{ aspectRatio: '1' }} />;
                  }

                  const disabled = isDateDisabled(day);
                  const selected = isDateSelected(day);

                  return (
                    <button
                      key={`day-${day}`}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleSelectDay(day)}
                      style={{
                        aspectRatio: '1',
                        borderRadius: '10px',
                        border: selected
                          ? '1.5px solid #c084fc'
                          : '1px solid rgba(255, 255, 255, 0.06)',
                        backgroundColor: selected
                          ? '#9333ea'
                          : disabled
                          ? 'rgba(255, 255, 255, 0.015)'
                          : 'rgba(255, 255, 255, 0.04)',
                        color: selected
                          ? '#ffffff'
                          : disabled
                          ? 'rgba(255, 255, 255, 0.18)'
                          : '#f1f5f9',
                        fontWeight: selected ? 700 : 500,
                        fontSize: '0.88rem',
                        cursor: disabled ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: selected
                          ? '0 0 18px rgba(168, 85, 247, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.3)'
                          : 'none',
                        transition: 'all 180ms ease',
                      }}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* iOS-Style Scroll-Wheel Time Picker Column */}
            <div
              style={{
                borderLeft: '1px solid rgba(255, 255, 255, 0.08)',
                paddingLeft: 'clamp(1rem, 2vw, 2rem)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <h3
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '1.25rem',
                        fontWeight: 600,
                        color: '#ffffff',
                        margin: '0 0 0.25rem',
                      }}
                    >
                      Select Time
                    </h3>

                    {/* Timezone Badge */}
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        padding: '0.2rem 0.65rem',
                        borderRadius: '9999px',
                        backgroundColor: 'rgba(168, 85, 247, 0.1)',
                        border: '1px solid rgba(168, 85, 247, 0.25)',
                        fontSize: '0.72rem',
                        fontFamily: 'var(--font-mono)',
                        color: '#c084fc',
                      }}
                      title={`Your detected local timezone: ${clientTimezone}`}
                    >
                      <Globe size={11} />
                      <span>{clientTimezone}</span>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.82rem', color: '#c084fc', margin: 0 }}>
                    {formattedSelectedDate || 'Choose a date'}
                  </p>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <WheelTimePicker
                    hour={selectedHour}
                    minute={selectedMinute}
                    period={selectedPeriod}
                    onChange={(h, m, p) => {
                      setSelectedHour(h);
                      setSelectedMinute(m);
                      setSelectedPeriod(p);
                    }}
                  />
                </div>

                {/* Conflict or Past Warning */}
                {isSlotInPast && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '10px',
                      backgroundColor: 'rgba(239, 68, 68, 0.12)',
                      border: '1px solid rgba(239, 68, 68, 0.35)',
                      color: '#fca5a5',
                      fontSize: '0.78rem',
                      marginBottom: '1rem',
                    }}
                  >
                    <AlertCircle size={15} style={{ flexShrink: 0 }} />
                    <span>Selected time is in the past. Please select an upcoming hour.</span>
                  </div>
                )}

                {slotConflict && !isSlotInPast && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '10px',
                      backgroundColor: 'rgba(245, 158, 11, 0.12)',
                      border: '1px solid rgba(245, 158, 11, 0.35)',
                      color: '#fcd34d',
                      fontSize: '0.78rem',
                      marginBottom: '1rem',
                    }}
                  >
                    <AlertCircle size={15} style={{ flexShrink: 0 }} />
                    <span>This time slot has an existing reservation. Please pick another slot.</span>
                  </div>
                )}

                {isLoadingAvailability && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      fontSize: '0.75rem',
                      color: 'rgba(255, 255, 255, 0.45)',
                      marginBottom: '0.75rem',
                    }}
                  >
                    <Loader2 size={13} className="animate-spin text-purple-400" />
                    <span>Checking studio calendar availability...</span>
                  </div>
                )}
              </div>

              {/* Bottom Continue Action */}
              <div
                style={{
                  borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                  paddingTop: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.78rem', color: 'rgba(255, 255, 255, 0.5)' }}>
                    Selected Time
                  </div>
                  <div style={{ fontSize: '0.92rem', color: '#ffffff', fontWeight: 600 }}>
                    {selectedDate
                      ? `${formattedSelectedDateLong} · ${selectedTime}`
                      : 'Choose a date'}
                  </div>
                </div>

                <ShinyButton
                  type="button"
                  onClick={handleProceedToDetails}
                  disabled={!selectedDate || !selectedTime || isSlotInPast || slotConflict}
                >
                  Continue <ArrowRight size={16} className="inline-block ml-2 align-middle" />
                </ShinyButton>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Meeting Purpose, Duration & Contact Details */}
        {step === 'details' && (
          <form
            onSubmit={handleConfirmMeeting}
            style={{
              backgroundColor: 'rgba(14, 10, 22, 0.78)',
              borderRadius: '24px',
              border: '1px solid rgba(168, 85, 247, 0.22)',
              padding: 'clamp(1.75rem, 3.5vw, 2.75rem)',
              boxShadow:
                '0 30px 60px rgba(0, 0, 0, 0.7), 0 0 35px rgba(147, 51, 234, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
            }}
          >
            {/* Back Button */}
            <button
              type="button"
              onClick={() => {
                setStep('datetime');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                backgroundColor: 'transparent',
                border: 'none',
                color: '#c084fc',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                marginBottom: '1.75rem',
                padding: '0.35rem 0.65rem',
                borderRadius: '8px',
                transition: 'all 180ms ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#ffffff';
                e.currentTarget.style.backgroundColor = 'rgba(168, 85, 247, 0.12)';
                e.currentTarget.style.transform = 'translateX(-3px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#c084fc';
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.transform = 'translateX(0)';
              }}
            >
              &larr; Back to Date &amp; Time
            </button>

            {formError && (
              <div
                style={{
                  padding: '0.85rem 1.25rem',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  color: '#fca5a5',
                  fontSize: '0.85rem',
                  marginBottom: '1.75rem',
                }}
              >
                {formError}
              </div>
            )}

            {/* Section 1: "What would you like to discuss?" */}
            <div style={{ marginBottom: '2.25rem' }}>
              <label
                htmlFor="meeting-purpose"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(1.2rem, 2vw, 1.45rem)',
                  fontWeight: 600,
                  color: '#ffffff',
                  marginBottom: '0.65rem',
                }}
              >
                <MessageSquare size={20} color="#c084fc" />
                What would you like to discuss?
              </label>
              <p
                style={{
                  fontSize: '0.85rem',
                  color: 'rgba(255, 255, 255, 0.6)',
                  margin: '0 0 0.85rem',
                }}
              >
                Describe your project, creative objectives, timeline, or any specific questions
                you have for our team.
              </p>
              <textarea
                id="meeting-purpose"
                rows={4}
                required
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="e.g., We are launching a new consumer brand campaign and need high-end CGI commercials, social visual identity, and spatial 3D animations..."
                style={{
                  width: '100%',
                  padding: '1rem 1.15rem',
                  borderRadius: '14px',
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: '#ffffff',
                  fontSize: '0.92rem',
                  lineHeight: 1.6,
                  fontFamily: 'var(--font-sans)',
                  resize: 'vertical',
                  outline: 'none',
                  boxShadow: 'inset 0 2px 6px rgba(0, 0, 0, 0.4)',
                  transition: 'border-color 200ms ease, box-shadow 200ms ease',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = '#c084fc';
                  e.currentTarget.style.boxShadow = '0 0 14px rgba(168, 85, 247, 0.3)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
                  e.currentTarget.style.boxShadow = 'inset 0 2px 6px rgba(0, 0, 0, 0.4)';
                }}
              />
            </div>

            {/* Section 2: Meeting Duration Selector (10, 15, 20, 30, 45, 60 minutes) */}
            <div style={{ marginBottom: '2.5rem' }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.2rem',
                  fontWeight: 600,
                  color: '#ffffff',
                  marginBottom: '0.45rem',
                }}
              >
                <Clock size={18} color="#c084fc" />
                Select Meeting Duration
              </label>
              <p
                style={{
                  fontSize: '0.85rem',
                  color: 'rgba(255, 255, 255, 0.6)',
                  margin: '0 0 1rem',
                }}
              >
                Choose how much time you need (options from 10 minutes to 1 hour):
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                  gap: '0.75rem',
                }}
              >
                {DURATION_OPTIONS.map((dur) => {
                  const isSelected = duration === dur;
                  return (
                    <button
                      key={dur}
                      type="button"
                      onClick={() => setDuration(dur)}
                      style={{
                        padding: '0.9rem 0.75rem',
                        borderRadius: '12px',
                        border: isSelected
                          ? '1.5px solid #c084fc'
                          : '1px solid rgba(255, 255, 255, 0.08)',
                        backgroundColor: isSelected
                          ? 'rgba(147, 51, 234, 0.28)'
                          : 'rgba(255, 255, 255, 0.03)',
                        color: isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.85)',
                        cursor: 'pointer',
                        textAlign: 'center',
                        boxShadow: isSelected
                          ? '0 0 20px rgba(168, 85, 247, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                          : 'none',
                        transition: 'all 180ms ease',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '1.15rem',
                          fontWeight: 700,
                          color: isSelected ? '#ffffff' : '#f1f5f9',
                        }}
                      >
                        {dur} min
                      </div>
                      <div
                        style={{
                          fontSize: '0.72rem',
                          color: isSelected ? '#e9d5ff' : 'rgba(255, 255, 255, 0.45)',
                          marginTop: '0.15rem',
                        }}
                      >
                        {dur === 60 ? 'Full Hour Session' : dur <= 20 ? 'Quick Sync' : 'Strategy Session'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Section 3: Contact Info */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '1.25rem',
                marginBottom: '2.5rem',
              }}
            >
              <div>
                <label
                  htmlFor="client-name"
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    color: 'rgba(255, 255, 255, 0.9)',
                    marginBottom: '0.45rem',
                  }}
                >
                  Your Name *
                </label>
                <div style={{ position: 'relative' }}>
                  <User
                    size={16}
                    color="rgba(255, 255, 255, 0.4)"
                    style={{ position: 'absolute', left: '12px', top: '14px' }}
                  />
                  <input
                    id="client-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jane Doe"
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem 0.75rem 2.3rem',
                      borderRadius: '12px',
                      backgroundColor: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      color: '#ffffff',
                      fontSize: '0.9rem',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="client-email"
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    color: 'rgba(255, 255, 255, 0.9)',
                    marginBottom: '0.45rem',
                  }}
                >
                  Work Email *
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail
                    size={16}
                    color="rgba(255, 255, 255, 0.4)"
                    style={{ position: 'absolute', left: '12px', top: '14px' }}
                  />
                  <input
                    id="client-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jane@company.com"
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem 0.75rem 2.3rem',
                      borderRadius: '12px',
                      backgroundColor: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      color: '#ffffff',
                      fontSize: '0.9rem',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="client-company"
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    color: 'rgba(255, 255, 255, 0.9)',
                    marginBottom: '0.45rem',
                  }}
                >
                  Company / Brand (Optional)
                </label>
                <div style={{ position: 'relative' }}>
                  <Building
                    size={16}
                    color="rgba(255, 255, 255, 0.4)"
                    style={{ position: 'absolute', left: '12px', top: '14px' }}
                  />
                  <input
                    id="client-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Brand name"
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem 0.75rem 2.3rem',
                      borderRadius: '12px',
                      backgroundColor: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      color: '#ffffff',
                      fontSize: '0.9rem',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Live Booking Summary Card */}
            <div
              style={{
                backgroundColor: 'rgba(20, 14, 32, 0.8)',
                border: '1px solid rgba(192, 132, 252, 0.3)',
                borderRadius: '16px',
                padding: '1.5rem',
                marginBottom: '2rem',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  color: '#c084fc',
                  textTransform: 'uppercase',
                  marginBottom: '1rem',
                }}
              >
                SUMMARY OF MEETING
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '1rem',
                  marginBottom: purpose ? '1rem' : 0,
                }}
              >
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.45)' }}>
                    DATE:
                  </span>
                  <div style={{ fontWeight: 600, color: '#ffffff', fontSize: '0.92rem' }}>
                    {formattedSelectedDateLong}
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.45)' }}>
                    TIME:
                  </span>
                  <div style={{ fontWeight: 600, color: '#ffffff', fontSize: '0.92rem' }}>
                    {selectedTime}
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.45)' }}>
                    DURATION:
                  </span>
                  <div style={{ fontWeight: 600, color: '#ffffff', fontSize: '0.92rem' }}>
                    {duration} Minutes
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.45)' }}>
                    TIMEZONE:
                  </span>
                  <div style={{ fontWeight: 600, color: '#ffffff', fontSize: '0.92rem' }}>
                    {clientTimezone}
                  </div>
                </div>
              </div>

              {purpose && (
                <div
                  style={{
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    paddingTop: '0.75rem',
                  }}
                >
                  <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.45)' }}>
                    PURPOSE:
                  </span>
                  <div
                    style={{
                      fontSize: '0.88rem',
                      color: 'rgba(255, 255, 255, 0.85)',
                      marginTop: '0.2rem',
                      fontStyle: 'italic',
                    }}
                  >
                    &ldquo;{purpose}&rdquo;
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Meeting Button */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '1rem',
              }}
            >
              <div style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.45)', maxWidth: '420px' }}>
                Requests undergo manual review. Upon confirmation, you will receive an official Google Meet link and calendar invitation.
              </div>

              <ShinyButton type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    Submitting Request... <Loader2 size={18} className="inline-block ml-2 align-middle animate-spin" />
                  </>
                ) : (
                  <>
                    Confirm Meeting <CheckCircle2 size={18} className="inline-block ml-2 align-middle" />
                  </>
                )}
              </ShinyButton>
            </div>
          </form>
        )}

        {/* STEP 3: Confirmed / Pending Approval State */}
        {step === 'confirmed' && (
          <div
            style={{
              backgroundColor: 'rgba(14, 10, 22, 0.85)',
              borderRadius: '24px',
              border: '1.5px solid rgba(192, 132, 252, 0.35)',
              padding: 'clamp(2rem, 5vw, 3.5rem)',
              boxShadow:
                '0 35px 70px rgba(0, 0, 0, 0.85), 0 0 45px rgba(168, 85, 247, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              textAlign: 'center',
            }}
          >
            {/* Glowing Icon */}
            <div
              style={{
                width: '76px',
                height: '76px',
                borderRadius: '50%',
                backgroundColor: 'rgba(168, 85, 247, 0.15)',
                border: '2px solid rgba(192, 132, 252, 0.6)',
                color: '#c084fc',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.5rem',
                boxShadow:
                  '0 0 35px rgba(168, 85, 247, 0.5), inset 0 0 15px rgba(192, 132, 252, 0.3)',
              }}
            >
              <CheckCircle2 size={42} />
            </div>

            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                fontWeight: 700,
                letterSpacing: '0.2em',
                color: '#c084fc',
                textTransform: 'uppercase',
                marginBottom: '0.65rem',
              }}
            >
              REQUEST SUBMITTED &bull; {confirmedBookingId}
            </div>

            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(2rem, 3.5vw, 2.8rem)',
                fontWeight: 700,
                color: '#ffffff',
                margin: '0 0 1rem',
              }}
            >
              Booking Request Received
            </h2>

            <p
              style={{
                fontSize: '1rem',
                color: 'rgba(255, 255, 255, 0.7)',
                maxWidth: '56ch',
                margin: '0 auto 1.5rem',
                lineHeight: 1.6,
              }}
            >
              Thank you, {name}! Your session request has been submitted to the Kryptic.studio team.
              We manually review all client appointments before scheduling to ensure tailored preparation.
            </p>

            {/* Notification Callout */}
            <div
              style={{
                maxWidth: '620px',
                margin: '0 auto 2.25rem',
                padding: '0.9rem 1.25rem',
                borderRadius: '12px',
                backgroundColor: 'rgba(168, 85, 247, 0.08)',
                border: '1px solid rgba(168, 85, 247, 0.25)',
                fontSize: '0.88rem',
                color: 'rgba(255, 255, 255, 0.85)',
                lineHeight: 1.5,
              }}
            >
              Once approved, a confirmation email with your official{' '}
              <strong style={{ color: '#c084fc' }}>Google Meet link</strong> and calendar invitation will be dispatched to{' '}
              <strong style={{ color: '#ffffff' }}>{email}</strong>.
            </div>

            {/* Booking Details Card */}
            <div
              style={{
                maxWidth: '620px',
                margin: '0 auto 2.5rem',
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                padding: '1.5rem',
                textAlign: 'left',
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                  gap: '1rem',
                  marginBottom: '1rem',
                }}
              >
                <div>
                  <span style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.45)' }}>
                    DATE
                  </span>
                  <div style={{ fontWeight: 600, color: '#ffffff', fontSize: '0.92rem' }}>
                    {formattedSelectedDateLong}
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.45)' }}>
                    TIME
                  </span>
                  <div style={{ fontWeight: 600, color: '#ffffff', fontSize: '0.92rem' }}>
                    {selectedTime}
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.45)' }}>
                    DURATION
                  </span>
                  <div style={{ fontWeight: 600, color: '#ffffff', fontSize: '0.92rem' }}>
                    {duration} Minutes
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.45)' }}>
                    STATUS
                  </span>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      fontWeight: 600,
                      color: '#fbbf24',
                      fontSize: '0.88rem',
                      marginTop: '0.1rem',
                    }}
                  >
                    <span
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: '#fbbf24',
                        boxShadow: '0 0 8px rgba(251, 191, 36, 0.6)',
                      }}
                    />
                    Pending Approval
                  </div>
                </div>
              </div>

              <div
                style={{
                  borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                  paddingTop: '0.85rem',
                }}
              >
                <span style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.45)' }}>
                  PURPOSE
                </span>
                <div
                  style={{
                    fontSize: '0.9rem',
                    color: 'rgba(255, 255, 255, 0.85)',
                    marginTop: '0.25rem',
                    lineHeight: 1.5,
                  }}
                >
                  {purpose}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '1rem',
                flexWrap: 'wrap',
              }}
            >
              <Link
                href="/"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem 1.75rem',
                  borderRadius: '9999px',
                  background:
                    'linear-gradient(135deg, #e9d5ff 0%, #c084fc 35%, #9333ea 75%, #7e22ce 100%)',
                  color: '#0e0416',
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  textDecoration: 'none',
                  boxShadow: '0 0 24px rgba(168, 85, 247, 0.6)',
                }}
              >
                Return to Studio Home
              </Link>

              <button
                type="button"
                onClick={() => {
                  setStep('datetime');
                  setSelectedHour('10');
                  setSelectedMinute('30');
                  setSelectedPeriod('AM');
                  setPurpose('');
                  setName('');
                  setEmail('');
                  setCompany('');
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '9999px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                <CalendarPlus size={16} />
                Book Another Meeting
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
