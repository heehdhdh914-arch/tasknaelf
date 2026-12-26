'use client';

import { useState } from 'react';
import { AuthModal } from '@/components/auth/auth-modal';
import { BookingSection } from '@/components/booking/booking-section';
import { HeroSection } from '@/components/landing/hero-section';
import { HowItWorks } from '@/components/landing/how-it-works';
import { SiteFooter } from '@/components/landing/site-footer';
import { SiteHeader } from '@/components/landing/site-header';
import { useSession } from '@/features/auth/use-session';

export default function HomePage() {
  const session = useSession();
  const [authOpen, setAuthOpen] = useState(false);

  function openLogin() {
    setAuthOpen(true);
  }

  return (
    <main className="site-shell">
      <SiteHeader user={session.user} onLogin={openLogin} onLogout={session.signOut} />
      <HeroSection />
      <BookingSection user={session.user} onLogin={openLogin} />
      <HowItWorks />
      <SiteFooter />
      {authOpen && (
        <AuthModal onClose={() => setAuthOpen(false)} onAuthenticated={session.saveSession} />
      )}
    </main>
  );
}
