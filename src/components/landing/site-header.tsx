'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft, Footprints, LogOut, Menu, UserRound, X } from 'lucide-react';
import type { User } from '@/features/auth/types';

type SiteHeaderProps = {
  checking: boolean;
  user: User | null;
  onLogin: () => void;
  onLogout: () => void;
};

export function SiteHeader({ checking, user, onLogin, onLogout }: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const closeMenu = () => setMobileNavOpen(false);

  return (
    <header
      className="topbar"
      onKeyDown={(event) => {
        if (event.key === 'Escape') closeMenu();
      }}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closeMenu();
      }}
    >
      <Link onClick={closeMenu} href="/" className="brand" aria-label="ساحة، الصفحة الرئيسية">
        <span className="brand-mark">
          <Footprints size={21} />
        </span>
        <span>
          ساحة<span className="brand-dot">.</span>
          <small>مساحتك للعب</small>
        </span>
      </Link>
      <nav
        id="site-menu"
        className={mobileNavOpen ? 'nav-links nav-open' : 'nav-links'}
        aria-label="التنقل"
      >
        {[
          ['/', 'الرئيسية'],
          ['/booking', 'الحجز'],
          ['/how', 'كيف يعمل'],
          ...(user?.role === 'admin' ? [['/admin', 'لوحة الإدارة']] : []),
        ].map(([href, label]) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? 'page' : undefined}
            onClick={closeMenu}
          >
            {label}
          </Link>
        ))}
      </nav>
      <div className="top-actions">
        {user ? (
          <>
            <div className="user-pill">
              <span className="avatar">
                <UserRound size={16} />
              </span>
              <span>{user.name}</span>
            </div>
            <button
              className="logout-button"
              onClick={() => {
                closeMenu();
                onLogout();
              }}
              title="تسجيل الخروج"
              aria-label="تسجيل الخروج"
            >
              <LogOut size={17} />
            </button>
          </>
        ) : (
          <button
            className="login-button"
            disabled={checking}
            onClick={() => {
              closeMenu();
              onLogin();
            }}
          >
            تسجيل الدخول <ArrowLeft size={16} />
          </button>
        )}
        <button
          className="menu-toggle"
          aria-label="القائمة"
          aria-expanded={mobileNavOpen}
          aria-controls="site-menu"
          onClick={() => setMobileNavOpen(!mobileNavOpen)}
        >
          {mobileNavOpen ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
