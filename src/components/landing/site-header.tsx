'use client';

import { useState } from 'react';
import { ArrowLeft, Footprints, LogOut, Menu, UserRound, X } from 'lucide-react';
import type { User } from '@/features/auth/types';

type SiteHeaderProps = {
  user: User | null;
  onLogin: () => void;
  onLogout: () => void;
};

export function SiteHeader({ user, onLogin, onLogout }: SiteHeaderProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const closeMenu = () => setMobileNavOpen(false);

  return (
    <header className="topbar">
      <a href="#top" className="brand" aria-label="ساحة، الصفحة الرئيسية">
        <span className="brand-mark">
          <Footprints size={21} />
        </span>
        <span>
          ساحة<span className="brand-dot">.</span>
          <small>مساحتك للعب</small>
        </span>
      </a>
      <nav className={mobileNavOpen ? 'nav-links nav-open' : 'nav-links'} aria-label="التنقل">
        <a href="#booking" onClick={closeMenu}>
          الحجز
        </a>
        <a href="#how" onClick={closeMenu}>
          كيف يعمل
        </a>
        <a href="#footer" onClick={closeMenu}>
          تواصل معنا
        </a>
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
              onClick={onLogout}
              title="تسجيل الخروج"
              aria-label="تسجيل الخروج"
            >
              <LogOut size={17} />
            </button>
          </>
        ) : (
          <button className="login-button" onClick={onLogin}>
            تسجيل الدخول <ArrowLeft size={16} />
          </button>
        )}
        <button
          className="menu-toggle"
          aria-label="القائمة"
          onClick={() => setMobileNavOpen(!mobileNavOpen)}
        >
          {mobileNavOpen ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
