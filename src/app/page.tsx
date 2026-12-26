'use client';

import { useState } from 'react';
import { AuthModal } from '@/components/auth/auth-modal';
import { BookingSection } from '@/components/booking/booking-section';
import { HeroSection } from '@/components/landing/hero-section';
import { HowItWorks } from '@/components/landing/how-it-works';
import { SiteFooter } from '@/components/landing/site-footer';
import { SiteHeader } from '@/components/landing/site-header';
import { useSession } from '@/features/auth/use-session';
import { useBookingSlots } from '@/features/booking/use-booking-slots';
import { getToday } from '@/lib/date';

export default function HomePage() {
  const session = useSession();
  const booking = useBookingSlots(session.ready && Boolean(session.user));
  const [authOpen, setAuthOpen] = useState(false);

  function openLogin() {
    setAuthOpen(true);
  }

  function handleAuthenticated(value: Parameters<typeof session.saveSession>[0]) {
    session.saveSession(value);
    booking.chooseDate(getToday());
  }

  function handleLogout() {
    session.signOut();
  }

  return (
    <main className="site-shell">
      <SiteHeader user={session.user} onLogin={openLogin} onLogout={handleLogout} />
      <HeroSection />
      <BookingSection
        user={session.user}
        date={booking.date}
        slots={booking.slots}
        loading={booking.loading}
        busyId={booking.busyId}
        error={booking.error}
        notice={booking.notice}
        myCount={booking.myCount}
        availableCount={booking.availableCount}
        onLogin={openLogin}
        onDateChange={booking.chooseDate}
        onSelectSlot={booking.selectSlot}
        onRefresh={() => void booking.refresh()}
        onDismissNotice={booking.dismissNotice}
      />
      <HowItWorks />
      <SiteFooter />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} onAuthenticated={handleAuthenticated} />
    </main>
  );
}
