'use client';

import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createBooking, deleteBooking, fetchSlots } from './api';
import type { User } from '@/features/auth/types';
import type { Slot } from './types';
import { getToday } from '@/lib/date';
import { getErrorMessage } from '@/lib/api-client';

export function useBookingSlots(user: User) {
  const [now, setNow] = useState(Date.now);
  const params = useSearchParams();
  const selected = params.get('date') ?? '';
  const today = getToday();
  const date =
    /^\d{4}-\d{2}-\d{2}$/.test(selected) &&
    selected >= today &&
    !Number.isNaN(Date.parse(selected)) &&
    new Date(selected).toISOString().startsWith(selected)
      ? selected
      : today;
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const current = useRef<AbortController | null>(null);

  const refresh = useCallback(
    async (actionError = '') => {
      current.current?.abort();
      const controller = new AbortController();
      current.current = controller;
      setLoading(true);
      setSlots([]);
      setError(actionError);
      try {
        const rows = await fetchSlots(date, controller.signal);
        if (!controller.signal.aborted) setSlots(rows);
      } catch (cause) {
        if (!controller.signal.aborted) setError(actionError || getErrorMessage(cause));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    },
    [date],
  );

  useEffect(() => {
    setBusyId(null);
    setNotice('');
    void refresh();
    return () => current.current?.abort();
  }, [refresh]);

  const chooseDate = (nextDate: string) => {
    if (nextDate < getToday() || nextDate === date || nextDate.length !== 10) return;
    setSlots([]);
    setLoading(true);
    const url = new URL(window.location.href);
    url.searchParams.set('date', nextDate);
    window.history.pushState(null, '', url);
    setNotice('');
  };

  const selectSlot = async (slot: Slot) => {
    const view = current.current;
    if (!view || busyId || loading || slot.status === 'booked') return;
    setBusyId(slot.id);
    setError('');
    setNotice('');
    // Older /slots responses omit bookingId. Keep the create response for this browser.
    const key = `saha_booking:${user.email}:${date}:${slot.start}`;
    let actionError = '';
    try {
      const remaining = Date.parse(`${date}T${slot.start}:00Z`) - Date.now();
      if (slot.status === 'available') {
        if (remaining <= 0) throw new Error('لا يمكن حجز فترة بدأت أو انتهت.');
        const { data } = await createBooking(slot, date);
        const id = data.booking?.id ?? data.bookingId;
        if (id) localStorage.setItem(key, id);
        if (!view.signal.aborted) setNotice(`تم حجز الفترة ${slot.start} بنجاح. نراك في الملعب!`);
      } else {
        if (remaining < 2 * 60 * 60 * 1000) {
          throw new Error('يمكن الإلغاء قبل بدء الفترة بساعتين على الأقل.');
        }
        const id = slot.bookingId || localStorage.getItem(key);
        if (!id) throw new Error('معرّف الحجز غير متوفر. جرّب الإلغاء من المتصفح الذي حجزت منه.');
        await deleteBooking(id);
        localStorage.removeItem(key);
        if (!view.signal.aborted) setNotice(`تم إلغاء حجز الفترة ${slot.start}.`);
      }
    } catch (cause) {
      actionError = getErrorMessage(cause);
    } finally {
      if (!view.signal.aborted) {
        setBusyId(null);
        void refresh(actionError);
      }
    }
  };

  const myCount = slots.filter((slot) => slot.status === 'mine').length;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const availableCount = slots.filter(
    (slot) => slot.status === 'available' && Date.parse(`${date}T${slot.start}:00Z`) > now,
  ).length;

  return {
    date,
    now,
    chooseDate,
    slots,
    loading,
    busyId,
    error,
    notice,
    myCount,
    availableCount,
    selectSlot,
    refresh,
    dismissNotice: () => setNotice(''),
  };
}
