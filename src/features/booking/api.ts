import { istanbulDate, istanbulTime, utcDates } from '@/lib/date';
import { apiClient } from '@/lib/api-client';
import type { Slot, SlotStatus } from './types';

type RawSlot = {
  startAt?: string;
  startTime?: string | number;
  start?: string | number;
  time?: string | number;
  hour?: string | number;
  status?: string;
  state?: string;
  isBooked?: boolean;
  isMine?: boolean;
  mine?: boolean;
  isMyBooking?: boolean;
  bookingId?: string;
  booking?: { id?: string; _id?: string; isMine?: boolean };
};
type SlotsResponse = RawSlot[] | { slots?: RawSlot[]; data?: RawSlot[] };

function parseStatus(value: string | undefined): SlotStatus {
  const status = String(value ?? '').toLowerCase();
  if (['mine', 'my', 'my_booking', 'mine_booked', 'owned', 'حجزي'].includes(status)) return 'mine';
  if (['available', 'free', 'متاحة'].includes(status)) return 'available';
  return 'booked';
}

function normalizeSlot(raw: RawSlot, date: string): Slot {
  const startValue = String(
    raw.hour ?? raw.startAt ?? raw.startTime ?? raw.start ?? raw.time ?? '',
  );
  const timeMatch = startValue.match(/(?:^|T)(\d{1,2})(?::00)?(?::00(?:\.\d+)?)?Z?$/);
  const hour = Number(timeMatch?.[1]);
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    throw new Error('وقت الفترة غير صالح.');
  }
  const startAt = Date.parse(`${date}T${String(hour).padStart(2, '0')}:00:00Z`);
  const start = istanbulTime(startAt);
  const end = istanbulTime(startAt + 3600000);
  const isMine =
    raw.isMine === true ||
    raw.mine === true ||
    raw.isMyBooking === true ||
    raw.booking?.isMine === true;
  const availability =
    raw.status ??
    raw.state ??
    (raw.isBooked === true ? 'booked' : raw.isBooked === false ? 'available' : undefined);
  const status = isMine ? 'mine' : parseStatus(availability);
  const bookingId = raw.bookingId ?? raw.booking?.id ?? raw.booking?._id;

  return {
    id: String(startAt),
    startAt,
    start,
    end,
    status,
    ...(bookingId ? { bookingId: String(bookingId) } : {}),
  };
}

export async function fetchSlots(date: string, signal: AbortSignal): Promise<Slot[]> {
  const days = await Promise.all(
    utcDates(date).map(async (utcDate) => {
      const { data } = await apiClient.get<SlotsResponse>('/slots', {
        params: { date: utcDate },
        signal,
      });
      const rows = Array.isArray(data) ? data : (data?.slots ?? data?.data);
      if (!Array.isArray(rows)) throw new Error('تعذّر قراءة فترات الملعب.');
      return rows.map((row) => normalizeSlot(row, utcDate));
    }),
  );
  return days
    .flat()
    .filter((slot) => istanbulDate(slot.startAt) === date)
    .sort((a, b) => a.startAt - b.startAt);
}

export function createBooking(slot: Slot) {
  const utc = new Date(slot.startAt);
  return apiClient.post('/bookings', {
    date: utc.toISOString().slice(0, 10),
    hour: utc.getUTCHours(),
  });
}

export function deleteBooking(id: string) {
  return apiClient.delete(`/bookings/${encodeURIComponent(id)}`);
}
