'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { AuthModal } from '@/components/auth/auth-modal';
import { SiteFooter } from '@/components/landing/site-footer';
import { SiteHeader } from '@/components/landing/site-header';
import { useSession } from '@/features/auth/use-session';
import type { User } from '@/features/auth/types';

const SessionContext = createContext<{ user: User | null; onLogin: () => void } | null>(null);

export function useSiteSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error('SiteShell is required');
  return session;
}

export function SiteShell({ children }: { children: ReactNode }) {
  const session = useSession();
  const [authOpen, setAuthOpen] = useState(false);

  function openLogin() {
    setAuthOpen(true);
  }

  return (
    <div className="site-shell">
      <SiteHeader user={session.user} onLogin={openLogin} onLogout={session.signOut} />
      <SessionContext.Provider value={{ user: session.user, onLogin: openLogin }}>
        <main>{children}</main>
      </SessionContext.Provider>
      <SiteFooter />
      {authOpen && (
        <AuthModal onClose={() => setAuthOpen(false)} onAuthenticated={session.saveSession} />
      )}
    </div>
  );
}
