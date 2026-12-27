'use client';

import { canAccessAdmin } from '@/features/auth/access';
import { useEffect, useState } from 'react';
import { CalendarDays, LoaderCircle, RefreshCw } from 'lucide-react';
import { useSiteSession } from '@/components/landing/site-shell';
import { getErrorMessage } from '@/lib/api-client';
import { istanbulDate, istanbulTime } from '@/lib/date';
import { fetchBookings, limit, type Results } from './api';
import styles from './panel.module.css';

export default function AdminPage() {
  const { user } = useSiteSession();
  return user && canAccessAdmin(user) ? <Dashboard key={user.id} /> : null;
}

function Dashboard() {
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<Results | null>(null);
  const [error, setError] = useState('');
  const [now, setNow] = useState(Date.now);
  const pages = Math.max(1, Math.ceil((result?.total ?? 0) / limit));
  const reload = () => setRevision((value) => value + 1);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setResult(null);
    setError('');
    fetchBookings(date, page, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        const last = Math.max(1, Math.ceil(data.total / limit));
        if (page > last) setPage(last);
        else setResult(data);
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError(getErrorMessage(cause));
      });
    return () => controller.abort();
  }, [date, page, revision]);

  function filter(value: string) {
    setPage(1);
    setDate(value);
  }

  return (
    <section className={styles.panel}>
      <div className={styles.heading}>
        <div>
          <div className="eyebrow muted">
            <span className="heading-line" /> لوحة الإدارة
          </div>
          <h1>
            حجوزات الملعب<span>.</span>
          </h1>
          <small>جميع التواريخ والأوقات بتوقيت إسطنبول</small>
        </div>
        <div className={styles.count}>
          <CalendarDays aria-hidden="true" />
          {date ? 'حجوزات اليوم المحدد' : 'إجمالي الحجوزات'}
          <strong aria-live="polite">{result?.total ?? '—'}</strong>
        </div>
      </div>
      <div className={styles.tools}>
        <label>
          تاريخ الحجز{' '}
          <input
            type="date"
            value={date}
            min="0001-01-01"
            max="9999-12-31"
            onChange={(e) => {
              if (e.target.validity.valid) filter(e.target.value);
            }}
          />
        </label>
        {date && <button onClick={() => filter('')}>كل التواريخ</button>}
        <button onClick={reload} disabled={!result && !error}>
          <RefreshCw size={15} /> تحديث
        </button>
      </div>
      <div className={styles.card}>
        {error ? (
          <div className="loading-state" role="alert">
            {error}
            <button onClick={reload}>إعادة المحاولة</button>
          </div>
        ) : !result ? (
          <div className="loading-state" role="status">
            <LoaderCircle className="spin" /> جارٍ تحميل الحجوزات…
          </div>
        ) : !result.bookings.length ? (
          <div className="loading-state" role="status">
            <CalendarDays />
            {date ? 'لا توجد حجوزات في هذا التاريخ.' : 'لا توجد حجوزات حتى الآن.'}
          </div>
        ) : (
          <>
            <table aria-label="حجوزات الملعب">
              <thead>
                <tr>
                  <th>صاحب الحجز</th>
                  <th>تاريخ الحجز</th>
                  <th>ساعة اللعب</th>
                  <th>وقت إنشاء الحجز</th>
                  <th>الحالة</th>
                </tr>
              </thead>
              <tbody>
                {result.bookings.map((row) => {
                  const start = Date.parse(row.startAt);
                  const upcoming = start > now;
                  const live = !upcoming && now < start + 3600000;
                  return (
                    <tr key={row.id}>
                      <td>
                        <bdi>{row.user?.name || 'حساب غير متاح'}</bdi>
                        <small dir="ltr">{row.user?.email}</small>
                      </td>
                      <td data-label="تاريخ الحجز">
                        <bdi dir="ltr">{istanbulDate(start)}</bdi>
                      </td>
                      <td data-label="ساعة اللعب">
                        <bdi dir="ltr">
                          {istanbulTime(start)} – {istanbulTime(start + 3600000)}
                        </bdi>
                      </td>
                      <td data-label="وقت إنشاء الحجز">
                        <bdi dir="ltr">
                          {istanbulDate(row.createdAt)} · {istanbulTime(row.createdAt)}
                        </bdi>
                      </td>
                      <td data-label="الحالة">
                        <span
                          className={upcoming ? styles.future : live ? styles.live : styles.past}
                        >
                          {upcoming ? 'قادم' : live ? 'جارٍ الآن' : 'سابق'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <nav aria-label="صفحات الحجوزات" className={styles.pages}>
              <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
                السابق
              </button>
              <span aria-live="polite">
                {page} من {pages}
              </span>
              <button disabled={page >= pages} onClick={() => setPage(page + 1)}>
                التالي
              </button>
            </nav>
          </>
        )}
      </div>
    </section>
  );
}
