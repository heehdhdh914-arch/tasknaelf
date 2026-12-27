'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Footprints, LoaderCircle, ShieldCheck, X } from 'lucide-react';
import { GoogleButton } from './google-button';
import { validatePassword } from '@/features/auth/account';
import { authenticate, googleLogin } from '@/features/auth/api';
import type { AuthMode, Session } from '@/features/auth/types';
import { getErrorMessage } from '@/lib/api-client';

type AuthModalProps = {
  onClose?: () => void;
  admin?: boolean;
  onAuthenticated: (session: Session) => void;
};

export function AuthModal({ onClose, onAuthenticated, admin }: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => {
      request.current?.abort();
      element?.close();
    };
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const values = {
      name: String(formData.get('name') || '').trim(),
      email: String(formData.get('email') || '').trim(),
      password: String(formData.get('password') || ''),
    };
    void submit(async (signal) => {
      if (mode === 'register' && values.name.length < 2) {
        throw new Error('أدخل اسمًا من حرفين على الأقل.');
      }
      if (mode === 'register') validatePassword(values.password);
      return authenticate(mode, values, signal);
    });
  }

  async function submit(login: (signal: AbortSignal) => Promise<Session>) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError('');
    try {
      const session = await login(controller.signal);
      if (controller.signal.aborted) return;
      onAuthenticated(session);
      onClose?.();
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      request.current = null;
      setBusy(false);
    }
  }

  const panel = (
    <section className="auth-modal">
      {onClose && (
        <button className="modal-close" onClick={onClose} aria-label="إغلاق">
          <X size={19} />
        </button>
      )}
      <span className="modal-brand">
        <Footprints size={19} />
      </span>
      <div className="eyebrow muted">
        <span className="heading-line" /> أهلاً بك في ساحة
      </div>
      <h2 id="auth-title">
        {admin ? 'دخول لوحة الإدارة' : mode === 'login' ? 'جاهز للمباراة؟' : 'خلّنا نجهّز حسابك.'}
      </h2>
      <p>
        {admin
          ? 'أدخل البريد الإلكتروني وكلمة المرور لحساب المسؤول.'
          : mode === 'login'
            ? 'سجّل دخولك وتابع حجزك القادم.'
            : 'أنشئ حسابك واحجز ملعبك بكل سهولة.'}
      </p>
      {!admin && (
        <div className="auth-switch">
          <button
            disabled={busy}
            className={mode === 'login' ? 'selected' : ''}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            تسجيل الدخول
          </button>
          <button
            disabled={busy}
            className={mode === 'register' ? 'selected' : ''}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            حساب جديد
          </button>
        </div>
      )}
      <form onSubmit={handleSubmit}>
        {mode === 'register' && (
          <label>
            الاسم الكامل
            <input
              name="name"
              type="text"
              placeholder="مثال: أحمد محمد"
              autoComplete="name"
              required
              minLength={2}
              maxLength={80}
            />
          </label>
        )}
        <label>
          البريد الإلكتروني
          <input
            name="email"
            type="email"
            pattern=".+@.+[.].+"
            placeholder="name@example.com"
            autoComplete="email"
            required
          />
        </label>
        <label>
          كلمة المرور{mode === 'register' && ' (٨ أحرف على الأقل، ٧٢ بايت كحد أقصى)'}
          <input
            name="password"
            type="password"
            placeholder="••••••••"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            required
            minLength={mode === 'register' ? 8 : 1}
          />
        </label>
        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}
        <button className="submit-auth" disabled={busy}>
          {busy ? (
            <>
              <LoaderCircle className="spin" size={17} /> لحظة من فضلك...
            </>
          ) : (
            <>
              {mode === 'login' ? 'دخول إلى حسابك' : 'إنشاء حساب'} <ArrowLeft size={17} />
            </>
          )}
        </button>
      </form>
      {!admin && (
        <>
          <div className="auth-divider">أو</div>
          <GoogleButton
            busy={busy}
            onCredential={(token) => void submit((signal) => googleLogin(token, signal))}
          />
        </>
      )}
      <div className="auth-safe">
        <ShieldCheck size={15} /> بياناتك محمية وتستخدم لحجزك فقط
      </div>
    </section>
  );
  if (!onClose) return <div className="login-panel">{panel}</div>;
  return (
    <dialog
      ref={dialog}
      onCancel={onClose}
      aria-labelledby="auth-title"
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {panel}
    </dialog>
  );
}
