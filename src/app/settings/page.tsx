'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { LockKeyhole, LogOut, Trash2, UserRound } from 'lucide-react';
import { Avatar, Confirm, PasswordField } from '@/components/account/shared';
import { GoogleButton } from '@/components/auth/google-button';
import { useSiteSession } from '@/components/landing/site-shell';
import {
  changePassword,
  checkGoogleCredential,
  deleteAccount,
  editProfile,
  logoutAll,
} from '@/features/auth/account';
import type { User } from '@/features/auth/types';
import { getErrorMessage } from '@/lib/api-client';

type Action = 'delete' | 'logout' | 'password' | 'profile';
const value = (form: FormData, key: string) => String(form.get(key) ?? '');

export default function SettingsPage() {
  const { user } = useSiteSession();
  return user ? <Settings user={user} key={user.id} /> : null;
}

function Settings({ user }: { user: User }) {
  const { signOut, notify, updateProfile } = useSiteSession();
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [photo, setPhoto] = useState(user.avatarUrl ?? '');
  const [modal, setModal] = useState<'delete' | 'logout' | null>(null);
  const [credential, setCredential] = useState('');
  const [busy, setBusy] = useState<Action | null>(null);
  const [error, setError] = useState<{ action: Action; message: string } | null>(null);
  const google = user.provider === 'google';

  function open(action: typeof modal) {
    setCredential('');
    setError(null);
    setModal(action);
  }

  function verify(token: string) {
    try {
      checkGoogleCredential(token, user.email);
      setCredential(token);
      setError(null);
    } catch (cause) {
      setCredential('');
      setError({ action: 'delete', message: getErrorMessage(cause) });
    }
  }

  async function run(action: Action, form: FormData) {
    if (busy) return;
    setBusy(action);
    setError(null);
    try {
      if (action === 'profile') {
        const url = photo.trim();
        if (name.trim().length < 2) throw new Error('أدخل اسمًا من حرفين على الأقل.');
        if (url && !/^https?:\/\//i.test(url))
          throw new Error('استخدم رابط صورة يبدأ بـ https:// أو http://');
        const updated = await editProfile(name.trim(), url || null);
        updateProfile(updated);
        setName(updated.name);
        setPhoto(updated.avatarUrl ?? '');
        notify('تم تحديث ملفك الشخصي.');
        return;
      }
      if (action === 'password') {
        await changePassword(
          value(form, 'currentPassword'),
          value(form, 'newPassword'),
          value(form, 'repeat'),
        );
      } else if (action === 'logout') {
        await logoutAll();
      } else {
        if (user.role === 'admin') return;
        if (google) checkGoogleCredential(credential, user.email);
        await deleteAccount(
          google ? { credential } : { currentPassword: value(form, 'currentPassword') },
        );
      }
      signOut();
      notify(
        action === 'delete'
          ? 'تم حذف الحساب نهائيًا.'
          : action === 'password'
            ? 'تم تغيير كلمة المرور. سجّل الدخول مجددًا.'
            : 'تم تسجيل الخروج من جميع الأجهزة.',
      );
      router.replace('/login');
    } catch (cause) {
      if (action === 'delete') setCredential('');
      setError({ action, message: getErrorMessage(cause) });
    } finally {
      setBusy(null);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>, action: Action) {
    event.preventDefault();
    void run(action, new FormData(event.currentTarget));
  }

  return (
    <section className="account account-page">
      <div className="eyebrow muted">
        <span className="heading-line" /> حسابي
      </div>
      <h1>
        إعدادات الحساب<span>.</span>
      </h1>
      <div className="settings-grid">
        <form id="profile" className="account-card" onSubmit={(e) => submit(e, 'profile')}>
          <h2>
            <UserRound /> ملفي الشخصي
          </h2>
          <div className="profile-summary">
            <Avatar
              user={{ name: name.trim() || user.name, avatarUrl: photo ? user.avatarUrl : null }}
            />
            <div>
              <strong>{name.trim() || user.name}</strong>
              <small>{google ? 'الدخول عبر Google' : 'الدخول بكلمة المرور'}</small>
            </div>
          </div>
          <label>
            الاسم الكامل
            <input
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
            />
          </label>
          <label>
            البريد الإلكتروني
            <input dir="ltr" type="email" readOnly value={user.email} />
          </label>
          <label>
            رابط صورة الحساب
            <input
              dir="ltr"
              type="url"
              placeholder="https://…"
              value={photo}
              onChange={(e) => setPhoto(e.target.value)}
            />
          </label>
          {photo && (
            <button type="button" className="text-action" onClick={() => setPhoto('')}>
              إزالة الصورة
            </button>
          )}
          {error?.action === 'profile' && (
            <div role="alert" className="auth-error">
              {error.message}
            </div>
          )}
          <button
            className="primary"
            disabled={!!busy || (name === user.name && photo === (user.avatarUrl ?? ''))}
          >
            {busy === 'profile' ? 'جارٍ الحفظ…' : 'حفظ التغييرات'}
          </button>
        </form>
        <div className="settings-stack">
          {!google && (
            <form className="account-card" onSubmit={(e) => submit(e, 'password')}>
              <h2>
                <LockKeyhole /> تغيير كلمة المرور
              </h2>
              <PasswordField name="currentPassword" label="كلمة المرور الحالية" />
              <PasswordField name="newPassword" label="كلمة المرور الجديدة" />
              <small>٨ أحرف على الأقل وبحد أقصى ٧٢ بايت بترميز UTF-8.</small>
              <PasswordField name="repeat" label="تأكيد كلمة المرور الجديدة" />
              {error?.action === 'password' && (
                <div role="alert" className="auth-error">
                  {error.message}
                </div>
              )}
              <button className="primary" disabled={!!busy}>
                {busy === 'password' ? 'جارٍ التغيير…' : 'تغيير كلمة المرور وتسجيل الخروج'}
              </button>
            </form>
          )}
          <article className="account-card">
            <h2>
              <LogOut /> الأجهزة المتصلة
            </h2>
            <button className="secondary" disabled={!!busy} onClick={() => open('logout')}>
              تسجيل الخروج من جميع الأجهزة
            </button>
          </article>
        </div>
      </div>
      {user.role !== 'admin' && (
        <article className="account-card danger-zone">
          <div>
            <h2>
              <Trash2 /> حذف الحساب
            </h2>
            <p>حذف الحساب نهائي ولا يمكن التراجع عنه.</p>
          </div>
          <button className="danger" disabled={!!busy} onClick={() => open('delete')}>
            حذف حسابي
          </button>
        </article>
      )}
      {modal && (
        <Confirm
          title={modal === 'delete' ? 'حذف الحساب نهائيًا؟' : 'تسجيل الخروج من جميع الأجهزة؟'}
          danger={modal === 'delete'}
          busy={!!busy}
          onClose={() => open(null)}
          onConfirm={(form) => void run(modal, form)}
          error={error?.action === modal ? error.message : ''}
          action={modal === 'delete' ? 'تأكيد الحذف النهائي' : 'تسجيل الخروج'}
          disabled={modal === 'delete' && google && !credential}
        >
          {modal === 'logout' ? (
            <p>ستنتهي جميع الجلسات بما فيها جلستك على هذا الجهاز.</p>
          ) : (
            <>
              <p>
                سيُحذف حساب <bdi>{user.email}</bdi> بشكل دائم. لا يمكن استعادته.
              </p>
              {google ? (
                <div>
                  <p>أعد التحقق بالحساب نفسه عبر Google ثم أكّد الحذف خلال خمس دقائق.</p>
                  <GoogleButton onCredential={verify} busy={!!busy} />
                  {credential && <small role="status">تم اختيار الحساب المطابق.</small>}
                </div>
              ) : (
                <PasswordField name="currentPassword" label="كلمة المرور الحالية" />
              )}
            </>
          )}
        </Confirm>
      )}
    </section>
  );
}
