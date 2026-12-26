'use client';

import {
  Activity,
  CalendarDays,
  Check,
  CircleHelp,
  Clock3,
  LoaderCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useSiteSession } from '@/components/landing/site-shell';
import { Suspense, type ReactNode } from 'react';
import type { User } from '@/features/auth/types';
import { useBookingSlots } from '@/features/booking/use-booking-slots';
import { formatLongDate } from '@/lib/date';
import { DateControls } from './date-controls';
import { SlotGrid } from './slot-grid';

export function BookingSection() {
  const { user, onLogin } = useSiteSession();
  return (
    <section className="booking-section" id="booking">
      <div className="section-heading">
        <div>
          <div className="eyebrow muted">
            <span className="heading-line" /> خطط لمباراتك
          </div>
          <h2>
            اختر موعدك <span>المثالي.</span>
          </h2>
          <p>كل فترة مدتها ساعة واحدة. احجزها الآن وخلي الملعب علينا.</p>
        </div>
        <div className="open-status">
          <span className="live-dot" /> <bdi dir="ltr">10:00 – 24:00 UTC</bdi>
        </div>
      </div>

      {!user ? (
        <SignInPrompt onLogin={onLogin} />
      ) : (
        <Suspense fallback={<LoadingMessage />}>
          <DailySchedule key={user.email} user={user} />
        </Suspense>
      )}
    </section>
  );
}

function DailySchedule({ user }: { user: User }) {
  const {
    date,
    now,
    slots,
    loading,
    busyId,
    error,
    notice,
    myCount,
    availableCount,
    chooseDate,
    selectSlot,
    refresh,
    dismissNotice,
  } = useBookingSlots(user);
  const onRefresh = () => void refresh();

  return (
    <>
      <DateControls date={date} onChange={chooseDate} />
      <div className="slots-card">
        <div className="slots-head">
          <div>
            <h3>الفترات المتاحة</h3>
            <span>
              {formatLongDate(date)} <i>·</i> ١٠:٠٠ ص — ١٢:٠٠ ص (UTC)
            </span>
          </div>
          <SlotLegend />
        </div>
        {error && (
          <div role="alert" className="alert error-alert">
            <CircleHelp size={17} />
            {error}
            <button onClick={onRefresh}>إعادة المحاولة</button>
          </div>
        )}
        {notice && (
          <div role="status" className="alert success-alert">
            <Check size={17} />
            {notice}
            <button onClick={dismissNotice} aria-label="إغلاق">
              <X size={16} />
            </button>
          </div>
        )}
        {loading ? (
          <LoadingMessage />
        ) : slots.length === 0 && !error ? (
          <EmptyMessage onRefresh={onRefresh} />
        ) : (
          <SlotGrid now={now} date={date} slots={slots} busyId={busyId} onSelect={selectSlot} />
        )}
        <div className="slots-foot">
          <span>
            <ShieldCheck size={15} /> حجزك محفوظ وآمن
          </span>
          <span>{myCount} حجز في هذا اليوم</span>
        </div>
      </div>
      <QuickStats loading={loading} availableCount={availableCount} myCount={myCount} />
    </>
  );
}

function SignInPrompt({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="signin-prompt">
      <div className="prompt-icon">
        <CalendarDays size={22} />
      </div>
      <div>
        <b>خطوة واحدة وتكون جاهز</b>
        <span>سجّل دخولك عشان تشوف الفترات المتاحة وتحجز مكانك.</span>
      </div>
      <button onClick={onLogin}>
        دخول أو إنشاء حساب <span aria-hidden="true">←</span>
      </button>
    </div>
  );
}

function SlotLegend() {
  return (
    <div className="legend">
      <span>
        <i className="legend-dot available-dot" /> متاحة
      </span>
      <span>
        <i className="legend-dot taken-dot" /> محجوزة
      </span>
      <span>
        <i className="legend-dot mine-dot" /> حجزي
      </span>
    </div>
  );
}

function LoadingMessage() {
  return (
    <div className="loading-state">
      <LoaderCircle className="spin" size={25} />
      <span>نجهّز لك مواعيد الملعب...</span>
    </div>
  );
}

function EmptyMessage({ onRefresh }: { onRefresh: () => void }) {
  return (
    <div className="loading-state">
      <CalendarDays size={25} />
      <span>ما وصلتنا فترات لهذا اليوم. جرّب تحديث القائمة أو اختر تاريخًا آخر.</span>
      <button onClick={onRefresh}>تحديث</button>
    </div>
  );
}

function QuickStats({
  loading,
  availableCount,
  myCount,
}: {
  loading: boolean;
  availableCount: number;
  myCount: number;
}) {
  const available = loading ? '—' : String(availableCount).padStart(2, '0');
  const bookings = loading ? '—' : String(myCount).padStart(2, '0');
  return (
    <div className="quick-stats">
      <Stat
        icon={<Activity size={17} />}
        tone="green"
        label="فترات متاحة"
        value={available}
        unit="فترة"
      />
      <Stat
        icon={<CalendarDays size={17} />}
        tone="yellow"
        label="حجوزاتك في هذا اليوم"
        value={bookings}
        unit="حجز"
      />
      <Stat icon={<Clock3 size={17} />} tone="lilac" label="مدة كل حجز" value="٦٠" unit="دقيقة" />
    </div>
  );
}

function Stat({
  icon,
  tone,
  label,
  value,
  unit,
}: {
  icon: ReactNode;
  tone: string;
  label: string;
  value: string;
  unit: string;
}) {
  return (
    <div>
      <span className={`stat-icon ${tone}`}>{icon}</span>
      <span>
        <small>{label}</small>
        <b>
          {value} <i>{unit}</i>
        </b>
      </span>
    </div>
  );
}
