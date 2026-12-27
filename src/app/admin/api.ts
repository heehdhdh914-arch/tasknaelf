import { apiClient } from '@/lib/api-client';
import { istanbulDate, utcDates } from '@/lib/date';

type Booking = {
  id: string;
  startAt: string;
  createdAt: string;
  user: { name: string; email: string } | null;
};

export type Results = { bookings: Booking[]; total: number };
export const limit = 25;

export async function fetchBookings(
  date: string,
  page: number,
  signal: AbortSignal,
): Promise<Results> {
  async function request(page: number, date?: string) {
    const { data } = await apiClient.get<Results>('/admin', {
      params: { date, page, limit },
      signal,
    });
    if (
      !Array.isArray(data?.bookings) ||
      !Number.isInteger(data.total) ||
      data.bookings.some(
        (row) =>
          !Number.isFinite(Date.parse(row.startAt)) || !Number.isFinite(Date.parse(row.createdAt)),
      )
    ) {
      throw new Error('تعذّر قراءة بيانات الحجوزات.');
    }
    return data;
  }

  if (!date) return request(page);
  // Filter before pagination so midnight bookings count towards the correct local day.
  const days = await Promise.all(
    utcDates(date).map(async (day) => {
      const first = await request(1, day);
      const rows = [...first.bookings];
      for (let i = 2; i <= Math.ceil(first.total / limit); i++) {
        rows.push(...(await request(i, day)).bookings);
      }
      return rows;
    }),
  );
  const rows = days
    .flat()
    .filter((row) => istanbulDate(row.startAt) === date)
    .sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt));
  return { total: rows.length, bookings: rows.slice((page - 1) * limit, page * limit) };
}
