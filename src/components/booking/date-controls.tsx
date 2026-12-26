'use client';

import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDate, formatLongDate, getToday, shiftDate } from '@/lib/date';

type DateControlsProps = { date: string; onChange: (date: string) => void };

export function DateControls({ date, onChange }: DateControlsProps) {
  return (
    <div className="booking-toolbar">
      <div className="date-picker">
        <button aria-label="اليوم السابق" disabled={shiftDate(date, -1) < getToday()} onClick={() => onChange(shiftDate(date, -1))}><ChevronRight size={17} /></button>
        <div className="selected-date"><CalendarDays size={19} /><span><small>{date === getToday() ? 'اليوم' : 'التاريخ المحدد'}</small><b>{formatLongDate(date)}</b></span></div>
        <button aria-label="اليوم التالي" onClick={() => onChange(shiftDate(date, 1))}><ChevronLeft size={17} /></button>
        <input aria-label="اختيار تاريخ" type="date" min={getToday()} value={date} onChange={event => event.target.value && onChange(event.target.value)} />
      </div>
      <div className="date-chips">{[0, 1, 2, 3].map(offset => {
        const nextDate = shiftDate(getToday(), offset);
        return <button key={nextDate} className={nextDate === date ? 'date-chip active' : 'date-chip'} onClick={() => onChange(nextDate)}>
          <span>{offset === 0 ? 'اليوم' : formatDate(nextDate, { weekday: 'short' })}</span>
          <b>{formatDate(nextDate, { day: 'numeric', month: 'short' })}</b>
        </button>;
      })}</div>
    </div>
  );
}
