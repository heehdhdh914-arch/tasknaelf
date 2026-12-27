'use client';

import { canAccessAdmin } from '@/features/auth/access';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AuthModal } from '@/components/auth/auth-modal';
import { SiteFooter } from '@/components/landing/site-footer';
import { SiteHeader } from '@/components/landing/site-header';
import { useSession } from '@/features/auth/use-session';
import { Skeleton } from '@/components/account/shared';
import type { Session, User } from '@/features/auth/types';

const SessionContext = createContext<{
  user: User | null;
  checking: boolean;
  onLogin: () => void;
  saveSession: (session: Session) => void;
  updateProfile: (profile: User) => void;
  signOut: () => void;
  notify: (message: string) => void;
} | null>(null);

export function useSiteSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error('SiteShell is required');
  return session;
}

export function SiteShell({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ message: string } | null>(null);
  const notify = useCallback((message: string) => setToast({ message }), []);
  const session = useSession(notify);
  const path = usePathname();
  const admin = path === '/admin';
  const restricted = admin || path === '/settings' || path === '/my-bookings';
  const protectedPage = restricted || path === '/booking' || path === '/login';
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    if (session.denied || session.user) setAuthOpen(false);
  }, [session.denied, session.user]);

  function openLogin() {
    if (restricted || path === '/login') {
      document.querySelector<HTMLInputElement>('.login-panel input[name="email"]')?.focus();
      return;
    }
    setAuthOpen(true);
  }

  return (
    <div className="site-shell">
      <SiteHeader
        checking={session.checking}
        user={session.user}
        onLogin={openLogin}
        onLogout={session.signOut}
      />
      <SessionContext.Provider
        value={{
          notify,
          saveSession: session.saveSession,
          signOut: session.signOut,
          updateProfile: session.updateProfile,
          checking: session.checking,
          user: session.user,
          onLogin: openLogin,
        }}
      >
        <main>
          {session.denied || (admin && session.user && !canAccessAdmin(session.user)) ? (
            <section className="access-state" role="alert">
              <h1>403 · الوصول غير مسموح</h1>
              <p>ليس لديك صلاحية للوصول إلى هذا المحتوى.</p>
              {admin && session.user && (
                <button onClick={session.signOut}>تسجيل الخروج والدخول بحساب المسؤول</button>
              )}
              {path === '/' ? (
                <button onClick={session.restore}>العودة للرئيسية</button>
              ) : (
                <Link href="/">العودة للرئيسية</Link>
              )}
            </section>
          ) : protectedPage && session.checking ? (
            <Skeleton />
          ) : protectedPage && session.error ? (
            <div className="access-state" role="alert">
              {session.error}
              <button onClick={session.restore}>إعادة المحاولة</button>
            </div>
          ) : restricted && !session.user ? (
            <AuthModal key={path} admin={admin} onAuthenticated={session.saveSession} />
          ) : (
            children
          )}
        </main>
      </SessionContext.Provider>
      {toast && (
        <div className="account-toast" role="status">
          {toast.message}
          <button aria-label="إغلاق" onClick={() => setToast(null)}>
            ×
          </button>
        </div>
      )}
      <SiteFooter />
      {authOpen && !session.denied && (
        <AuthModal onClose={() => setAuthOpen(false)} onAuthenticated={session.saveSession} />
      )}
    </div>
  );
}
