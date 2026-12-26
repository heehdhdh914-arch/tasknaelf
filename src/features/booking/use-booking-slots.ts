'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { createBooking, deleteBooking, fetchSlots } from './api';
import type { Slot } from './types';
import { getToday } from '@/lib/date';
import { getErrorMessage } from '@/lib/api-client';

export function useBookingSlots(enabled: boolean) {
  const [date, setDate] = useState(getToday);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const refresh = useCallback(async (showLoading = true) => {
    if (!enabled) return;
    if (showLoading) setLoading(true);
    setError('');
    try {
      setSlots(await fetchSlots(date));
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [date, enabled]);

  useEffect(() => { void refresh(); }, [refresh]);

  const chooseDate = (nextDate: string) => {
    if (nextDate < getToday()) return;
    setDate(nextDate);
    setNotice('');
  };

  const selectSlot = async (slot: Slot) => {
    if (!enabled || busyId || slot.status === 'booked') return;
    setBusyId(slot.id);
    setError('');
    setNotice('');
    try {
      if (slot.status === 'available') {
        await createBooking(slot, date);
        setNotice(`تم حجز الفترة ${slot.start} بنجاح. نراك في الملعب!`);
      } else {
        await deleteBooking(slot.bookingId || slot.id);
        setNotice(`تم إلغاء حجز الفترة ${slot.start}.`);
      }
      await refresh(false);
    } catch (cause) {
      setError(getErrorMessage(cause));
      try { setSlots(await fetchSlots(date)); } catch { /* Preserve the action error for the user. */ }
    } finally {
      setBusyId(null);
    }
  };

  const myCount = useMemo(() => slots.filter(slot => slot.status === 'mine').length, [slots]);
  const availableCount = useMemo(() => slots.filter(slot => slot.status === 'available').length, [slots]);

  return {
    date, chooseDate, slots, loading, busyId, error, notice,
    myCount, availableCount, selectSlot, refresh,
    dismissNotice: () => setNotice(''),
  };
}
