'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CalendarDays, Clock3 } from 'lucide-react';
import { Confirm, Skeleton } from '@/components/account/shared';
import { useSiteSession } from '@/components/landing/site-shell';
import { deleteBooking } from '@/features/booking/api';
import { apiClient, getErrorMessage } from '@/lib/api-client';
import { istanbulDate, istanbulTime } from '@/lib/date';

const filters = { all: 'الكل', upcoming: 'القادمة', past: 'السابقة' };
type Status = keyof typeof filters;
type Booking = { id: string; startAt: string; createdAt: string };
type Results = { bookings: Booking[]; total: number };
const limit = 20;
const deadline = 2 * 60 * 60 * 1000;

export default function MyBookings() {
  const { user } = useSiteSession();
  return user ? <HistoryList key={user.id} /> : null;
}

function HistoryList() {
  const { notify } = useSiteSession();
  const [status, setStatus] = useState<Status>('all');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Results | null>(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<Booking | null>(null);
  const [cancelError, setCancelError] = useState('');
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const [now, setNow] = useState(Date.now);
  const pages = Math.ceil((result?.total ?? 0) / limit);
  const reload = () => setRevision((n) => n + 1);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 10000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setError('');
    setResult(null);
    apiClient
      .get<Results>('/bookings/me', { params: { status, page, limit }, signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        if (
          !Array.isArray(data?.bookings) ||
          !Number.isInteger(data.total) ||
          data.bookings.some(
            (b) =>
              !b.id ||
              !Number.isFinite(Date.parse(b.startAt)) ||
              !Number.isFinite(Date.parse(b.createdAt)),
          )
        )
          throw new Error('تعذّر قراءة الحجوزات.');
        const last = Math.max(1, Math.ceil(data.total / limit));
        if (page > last) setPage(last);
        else setResult(data);
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError(getErrorMessage(cause));
      });
    return () => controller.abort();
  }, [status, page, revision]);

  async function cancel() {
    if (!selected || busy) return;
    setBusy(true);
    try {
      if (Date.parse(selected.startAt) - Date.now() < deadline)
        throw new Error('لا يمكن الإلغاء قبل الموعد بأقل من ساعتين.');
      await deleteBooking(selected.id);
      setSelected(null);
      notify('تم إلغاء حجزك.');
      reload();
    } catch (cause) {
      setCancelError(getErrorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="account account-page">
      <div className="eyebrow muted">
        <span className="heading-line" /> حسابي
      </div>
      <h1>
        حجوزاتي<span>.</span>
      </h1>
      <div className="history-tools">
        <div className="filters" role="group" aria-label="تصفية الحجوزات">
          {(Object.keys(filters) as Status[]).map((key) => (
            <button
              key={key}
              aria-pressed={key === status}
              onClick={() => {
                setPage(1);
                setStatus(key);
              }}
            >
              {filters[key]}
            </button>
          ))}
        </div>
        <small>بتوقيت إسطنبول {result && ` · عدد الحجوزات ${result.total}`}</small>
      </div>
      {error ? (
        <div className="loading-state" role="alert">
          {error}
          <button className="secondary" onClick={reload}>
            إعادة المحاولة
          </button>
        </div>
      ) : !result ? (
        <Skeleton />
      ) : !result.bookings.length ? (
        <div className="loading-state" role="status">
          <CalendarDays />
          لا توجد حجوزات في هذه القائمة.
          <Link className="primary" href="/booking">
            احجز موعدًا
          </Link>
        </div>
      ) : (
        <div className="history-grid">
          {result.bookings.map((row) => {
            const start = Date.parse(row.startAt);
            const remaining = start - now;
            const state = remaining > 0 ? 'upcoming' : remaining > -3600000 ? 'live' : 'past';
            return (
              <article className="account-card booking-entry" key={row.id}>
                <div className="row">
                  <h2>
                    <CalendarDays size={19} />
                    <bdi dir="ltr">{istanbulDate(start)}</bdi>
                  </h2>
                  <span className={'booking-state ' + state}>
                    {state === 'live' ? 'جارٍ الآن' : state === 'past' ? 'سابق' : 'قادم'}
                  </span>
                </div>
                <strong>
                  <Clock3 size={21} />
                  <bdi dir="ltr">
                    {istanbulTime(start)} – {istanbulTime(start + 3600000)}
                  </bdi>
                </strong>
                <small>
                  تم الحجز في{' '}
                  <bdi dir="ltr">
                    {istanbulDate(row.createdAt)} · {istanbulTime(row.createdAt)}
                  </bdi>
                </small>
                {remaining >= deadline ? (
                  <button
                    className="secondary"
                    onClick={() => {
                      setSelected(row);
                      setCancelError('');
                    }}
                  >
                    إلغاء الحجز
                  </button>
                ) : (
                  remaining > 0 && <small>أُغلق الإلغاء قبل الموعد بساعتين.</small>
                )}
              </article>
            );
          })}
        </div>
      )}
      {pages > 1 && (
        <nav className="history-pages" aria-label="صفحات الحجوزات">
          <button className="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            السابق
          </button>
          <span aria-live="polite">
            {page} من {pages}
          </span>
          <button className="secondary" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            التالي
          </button>
        </nav>
      )}
      {selected && (
        <Confirm
          title="إلغاء الحجز؟"
          busy={busy}
          error={cancelError}
          action="تأكيد الإلغاء"
          danger
          onClose={() => {
            setSelected(null);
            if (cancelError) reload();
          }}
          onConfirm={cancel}
        >
          <p>
            ستتاح فترة{' '}
            <bdi dir="ltr">
              {istanbulDate(selected.startAt)} · {istanbulTime(selected.startAt)}
            </bdi>{' '}
            بتوقيت إسطنبول للحجز من جديد.
          </p>
        </Confirm>
      )}
    </section>
  );
}
