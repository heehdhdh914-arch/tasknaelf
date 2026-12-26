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
  const startValue = String(raw.startTime ?? raw.start ?? raw.time ?? raw.hour ?? `${10 + index}:00`);
  const timeMatch = startValue.match(/(\d{1,2})(?::(\d{2}))?/);
  const hour = timeMatch ? Number(timeMatch[1]) : 10 + index;
  const start = timeMatch ? `${String(hour).padStart(2, '0')}:${timeMatch[2] ?? '00'}` : startValue;
  const end = String(raw.endTime ?? raw.end ?? `${String((hour + 1) % 24).padStart(2, '0')}:00`);
  const isMine = raw.isMine === true || raw.mine === true || raw.isMyBooking === true || raw.booking?.isMine === true;
  const availability = raw.status ?? raw.state ?? (raw.isBooked === true ? 'booked' : raw.isBooked === false ? 'available' : undefined);
  const status = isMine ? 'mine' : parseStatus(availability);
  const slotId = raw.id ?? raw._id ?? raw.slotId;
  const bookingId = raw.bookingId ?? raw.booking?.id ?? raw.booking?._id ?? (status === 'mine' ? slotId : undefined);

  return {
    id: String(slotId ?? `${start}-${index}`),
    start,
    end,
    status,
    ...(bookingId ? { bookingId: String(bookingId) } : {}),
  };
}

export async function fetchSlots(date: string): Promise<Slot[]> {
  const { data } = await apiClient.get<SlotsResponse>('/slots', { params: { date } });
  const rows = Array.isArray(data) ? data : data.slots ?? data.data ?? [];
  return rows.map(normalizeSlot);
}

export function createBooking(slot: Slot, date: string) {
  const hour = Number(slot.start.split(':')[0]);
  return apiClient.post('/bookings', { date, hour });
}

export function deleteBooking(id: string) {
  return apiClient.delete(`/bookings/${encodeURIComponent(id)}`);
}
