'use client';

import { Check, Clock3, LoaderCircle } from 'lucide-react';
import type { Slot } from '@/features/booking/types';

type SlotGridProps = { slots: Slot[]; busyId: string | null; onSelect: (slot: Slot) => void };

export function SlotGrid({ slots, busyId, onSelect }: SlotGridProps) {
  return (
    <div className="slot-grid">
      {slots.map((slot) => (
        <button
          key={slot.id}
          disabled={slot.status === 'booked' || busyId !== null}
          onClick={() => onSelect(slot)}
          className={`slot ${slot.status}`}
          aria-label={`${slot.start} إلى ${slot.end}، ${slot.status === 'mine' ? 'حجزي' : slot.status === 'available' ? 'متاحة' : 'محجوزة'}`}
        >
          <span className="slot-time">
            <Clock3 size={14} />
            {slot.start}
          </span>
          <span className="slot-label">
            {busyId === slot.id ? (
              <LoaderCircle className="spin" size={14} />
            ) : slot.status === 'mine' ? (
              <>
                <Check size={14} /> حجزي
              </>
            ) : slot.status === 'available' ? (
              'متاحة'
            ) : (
              'محجوزة'
            )}
          </span>
        </button>
      ))}
    </div>
  );
}
