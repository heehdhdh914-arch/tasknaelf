'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type { User } from '@/features/auth/types';

export function Avatar({ user }: { user: Pick<User, 'name' | 'avatarUrl'> }) {
  const [broken, setBroken] = useState('');
  const url = user.avatarUrl;
  const words = user.name.trim().split(/\s+/);
  const initials = (words.length > 1 ? [words[0], words[words.length - 1]] : words)
    .map((word) => Array.from(word)[0])
    .join('')
    .toUpperCase();
  return (
    <span className="avatar" aria-hidden="true">
      {url && /^https?:\/\//i.test(url) && broken !== url ? (
        // Remote profile images are supplied by users, without a fixed host.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" referrerPolicy="no-referrer" onError={() => setBroken(url)} />
      ) : (
        initials
      )}
    </span>
  );
}

export function Skeleton() {
  return (
    <div className="skeleton" role="status" aria-label="جارٍ التحميل">
      <span />
      <span />
      <span />
    </div>
  );
}

export function PasswordField({ name, label }: { name: string; label: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <label>
      {label}
      <span className="secret">
        <input
          type={visible ? 'text' : 'password'}
          name={name}
          required
          autoComplete={name === 'currentPassword' ? 'current-password' : 'new-password'}
          dir="ltr"
        />
        <button
          type="button"
          aria-label={visible ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </span>
    </label>
  );
}

export function Confirm({
  title,
  children,
  onClose,
  busy,
  error,
  action,
  danger,
  onConfirm,
  disabled = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  busy: boolean;
  error: string;
  action: string;
  danger?: boolean;
  onConfirm: (form: FormData) => void;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="confirm account"
      aria-labelledby="confirm-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy && !disabled) onConfirm(new FormData(e.currentTarget));
        }}
      >
        <h2 id="confirm-title">{title}</h2>
        {children}
        {error && (
          <div role="alert" className="auth-error">
            {error}
          </div>
        )}
        <div className="row">
          <button className="secondary" disabled={busy} type="button" onClick={onClose}>
            تراجع
          </button>
          <button className={danger ? 'danger' : 'primary'} disabled={busy || disabled}>
            {busy ? 'جارٍ التنفيذ…' : action}
          </button>
        </div>
      </form>
    </dialog>
  );
}
