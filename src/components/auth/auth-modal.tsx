'use client';

import { useState } from 'react';
import { ArrowLeft, Footprints, LoaderCircle, ShieldCheck, X } from 'lucide-react';
import { authenticate } from '@/features/auth/api';
import type { AuthMode, Session } from '@/features/auth/types';
import { getErrorMessage } from '@/lib/api-client';

type AuthModalProps = {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (session: Session) => void;
};

export function AuthModal({ open, onClose, onAuthenticated }: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!open) return null;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const formData = new FormData(event.currentTarget);
    const values = {
      name: String(formData.get('name') || ''),
      email: String(formData.get('email') || '').trim(),
      password: String(formData.get('password') || ''),
    };
    try {
      onAuthenticated(await authenticate(mode, values));
      onClose();
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <button className="modal-close" onClick={onClose} aria-label="إغلاق"><X size={19} /></button>
        <span className="modal-brand"><Footprints size={19} /></span>
        <div className="eyebrow muted"><span className="heading-line" /> أهلاً بك في ساحة</div>
        <h2 id="auth-title">{mode === 'login' ? 'جاهز للمباراة؟' : 'خلّنا نجهّز حسابك.'}</h2>
        <p>{mode === 'login' ? 'سجّل دخولك وتابع حجزك القادم.' : 'أنشئ حسابك واحجز ملعبك بكل سهولة.'}</p>
        <div className="auth-switch">
          <button className={mode === 'login' ? 'selected' : ''} onClick={() => { setMode('login'); setError(''); }}>تسجيل الدخول</button>
          <button className={mode === 'register' ? 'selected' : ''} onClick={() => { setMode('register'); setError(''); }}>حساب جديد</button>
        </div>
        <form onSubmit={handleSubmit}>
          {mode === 'register' && <label>الاسم الكامل<input name="name" type="text" placeholder="مثال: أحمد محمد" autoComplete="name" required minLength={2} /></label>}
          <label>البريد الإلكتروني<input name="email" type="email" placeholder="name@example.com" autoComplete="email" required /></label>
          <label>كلمة المرور<input name="password" type="password" placeholder="••••••••" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={6} /></label>
          {error && <div className="auth-error" role="alert">{error}</div>}
          <button className="submit-auth" disabled={busy}>{busy ? <><LoaderCircle className="spin" size={17} /> لحظة من فضلك...</> : <>{mode === 'login' ? 'دخول إلى حسابك' : 'إنشاء حساب'} <ArrowLeft size={17} /></>}</button>
        </form>
        <div className="auth-safe"><ShieldCheck size={15} /> بياناتك محمية وتستخدم لحجزك فقط</div>
      </section>
    </div>
  );
}
