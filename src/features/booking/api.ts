import { apiClient } from '@/lib/api-client';
import type { Slot, SlotStatus } from './types';

type RawSlot = {
  id?: string;
  _id?: string;
  slotId?: string;
  startTime?: string | number;
  start?: string | number;
  time?: string | number;
  hour?: string | number;
  endTime?: string;
  end?: string;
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

function normalizeSlot(raw: RawSlot, index: number): Slot {
  const startValue = String(raw.hour ?? raw.startTime ?? raw.start ?? raw.time ?? '');
  const timeMatch = startValue.match(/(?:^|T)(\d{1,2})(?::00)?(?::00(?:\.\d+)?)?Z?$/);
  const hour = Number(timeMatch?.[1]);
  if (!Number.isInteger(hour) || hour < 10 || hour > 23) {
    throw new Error('وقت الفترة غير صالح.');
  }
  const start = `${hour}:00`;
  const end = String(raw.endTime ?? raw.end ?? `${String((hour + 1) % 24).padStart(2, '0')}:00`);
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
  const slotId = raw.id ?? raw._id ?? raw.slotId;
  const bookingId =
    raw.bookingId ??
    raw.booking?.id ??
    raw.booking?._id ??
    (status === 'mine' ? slotId : undefined);

  return {
    id: String(slotId ?? `${start}-${index}`),
    start,
    end,
    status,
    ...(bookingId ? { bookingId: String(bookingId) } : {}),
  };
}

export async function fetchSlots(date: string, signal: AbortSignal): Promise<Slot[]> {
  const { data } = await apiClient.get<SlotsResponse>('/slots', { params: { date }, signal });
  const rows = Array.isArray(data) ? data : (data?.slots ?? data?.data);
  if (!Array.isArray(rows)) throw new Error('تعذّر قراءة فترات الملعب.');
  return rows.map(normalizeSlot);
}

export function createBooking(slot: Slot, date: string) {
  const hour = Number(slot.start.split(':')[0]);
  return apiClient.post<{ booking?: { id: string }; bookingId?: string }>('/bookings', {
    date,
    hour,
  });
}

export function deleteBooking(id: string) {
  return apiClient.delete(`/bookings/${encodeURIComponent(id)}`);
}
