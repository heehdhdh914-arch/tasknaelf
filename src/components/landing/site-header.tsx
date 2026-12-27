'use client';

import { canAccessAdmin } from '@/features/auth/access';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Avatar } from '@/components/account/shared';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Footprints, LayoutDashboard, LogOut, Menu, ChevronDown, X } from 'lucide-react';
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
  const [profileOpen, setProfileOpen] = useState(false);
  const profile = useRef<HTMLDivElement>(null);
  const closeMenu = () => {
    setMobileNavOpen(false);
    setProfileOpen(false);
  };
  useEffect(() => {
    function outside(event: PointerEvent) {
      if (!profile.current?.contains(event.target as Node)) setProfileOpen(false);
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, []);
  useEffect(closeMenu, [pathname, user?.id]);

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
        {canAccessAdmin(user) && (
          <Link
            href="/admin"
            className="login-button admin-shortcut"
            aria-label="لوحة الإدارة"
            aria-current={pathname === '/admin' ? 'page' : undefined}
            onClick={closeMenu}
          >
            <LayoutDashboard size={17} aria-hidden="true" />
            <span>لوحة الإدارة</span>
          </Link>
        )}
        {user ? (
          <div
            ref={profile}
            className="profile-menu"
            onBlur={(event) => {
              if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget))
                setProfileOpen(false);
            }}
          >
            <button
              className="user-pill"
              aria-label="قائمة الحساب"
              aria-expanded={profileOpen}
              onClick={() => {
                setMobileNavOpen(false);
                setProfileOpen(!profileOpen);
              }}
            >
              <Avatar user={user} />
              <ChevronDown size={15} />
              <span>{user.name}</span>
            </button>
            {profileOpen && (
              <div className="profile-links" onClick={closeMenu}>
                <Link href="/settings#profile">ملفي الشخصي</Link>
                <Link href="/my-bookings">حجوزاتي</Link>
                <Link href="/settings">إعدادات الحساب</Link>
                {canAccessAdmin(user) && <Link href="/admin">لوحة الإدارة</Link>}
                <button onClick={onLogout}>
                  <LogOut size={16} /> تسجيل الخروج
                </button>
              </div>
            )}
          </div>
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
