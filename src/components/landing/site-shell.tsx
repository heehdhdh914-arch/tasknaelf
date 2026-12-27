'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AuthModal } from '@/components/auth/auth-modal';
import { SiteFooter } from '@/components/landing/site-footer';
import { SiteHeader } from '@/components/landing/site-header';
import { useSession } from '@/features/auth/use-session';
import type { User } from '@/features/auth/types';

const SessionContext = createContext<{
  user: User | null;
  checking: boolean;
  onLogin: () => void;
} | null>(null);

export function useSiteSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error('SiteShell is required');
  return session;
}

export function SiteShell({ children }: { children: ReactNode }) {
  const session = useSession();
  const path = usePathname();
  const admin = path === '/admin';
  const protectedPage = admin || path === '/booking';
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    if (session.denied || session.user) setAuthOpen(false);
  }, [session.denied, session.user]);

  function openLogin() {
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
        value={{ checking: session.checking, user: session.user, onLogin: openLogin }}
      >
        <main>
          {session.denied || (admin && session.user && session.user.role !== 'admin') ? (
            <section className="access-state" role="alert">
              <h1>403 · الوصول غير مسموح</h1>
              <p>ليس لديك صلاحية للوصول إلى هذا المحتوى.</p>
              {path === '/' ? (
                <button onClick={session.restore}>العودة للرئيسية</button>
              ) : (
                <Link href="/">العودة للرئيسية</Link>
              )}
            </section>
          ) : protectedPage && session.checking ? (
            <div className="loading-state" role="status">
              نتحقق من جلستك…
            </div>
          ) : protectedPage && session.error ? (
            <div className="access-state" role="alert">
              {session.error}
              <button onClick={session.restore}>إعادة المحاولة</button>
            </div>
          ) : admin && !session.user ? (
            <div className="access-state">
              <h1>لوحة الإدارة</h1>
              <button onClick={openLogin}>تسجيل الدخول بحساب المسؤول</button>
            </div>
          ) : (
            children
          )}
        </main>
      </SessionContext.Provider>
      <SiteFooter />
      {authOpen && !session.denied && (
        <AuthModal onClose={() => setAuthOpen(false)} onAuthenticated={session.saveSession} />
      )}
    </div>
  );
}
