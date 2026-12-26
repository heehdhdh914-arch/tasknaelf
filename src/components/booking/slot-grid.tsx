'use client';

import { Check, Clock3, LoaderCircle, LockKeyhole } from 'lucide-react';
import type { Slot } from '@/features/booking/types';

type SlotGridProps = {
  date: string;
  now: number;
  slots: Slot[];
  busyId: string | null;
  onSelect: (slot: Slot) => void;
};

export function SlotGrid({ date, now, slots, busyId, onSelect }: SlotGridProps) {
  return (
    <div className="slot-grid">
      {slots.map((slot) => {
        const remaining = Date.parse(`${date}T${slot.start}:00Z`) - now;
        const expired = remaining <= 0;
        const mine = slot.status === 'mine';
        const locked = mine && remaining < 2 * 60 * 60 * 1000;
        const unavailable = expired || slot.status === 'booked';
        let label = 'متاحة';
        if (expired) label = remaining > -3600000 ? 'بدأت' : 'انتهت';
        else if (locked) label = 'حجزي · مغلق';
        else if (mine) label = 'إلغاء حجزي';
        else if (unavailable) label = 'محجوزة';

        return (
          <button
            key={slot.id}
            disabled={unavailable || locked || busyId !== null}
            onClick={() => onSelect(slot)}
            className={`slot ${unavailable ? 'booked' : slot.status}`}
            title={locked ? 'يمكن الإلغاء قبل بدء الفترة بساعتين على الأقل.' : undefined}
            aria-label={`${slot.start} إلى ${slot.end}، ${label}`}
          >
            <span className="slot-time">
              <Clock3 size={15} />
              {slot.start}
            </span>
            <span className="slot-label">
              {busyId === slot.id ? (
                <LoaderCircle className="spin" size={14} />
              ) : (
                <>
                  {locked ? <LockKeyhole size={13} /> : mine && !expired && <Check size={14} />}
                  {label}
                </>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
