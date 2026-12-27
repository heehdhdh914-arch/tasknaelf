const timeZone = 'Europe/Istanbul';
const calendar = new Intl.DateTimeFormat('sv-SE', {
  timeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function istanbulDate(value: number | string): string {
  return calendar.format(new Date(value));
}

export function istanbulTime(value: number | string): string {
  return clock.format(new Date(value));
}

export function getToday(): string {
  return istanbulDate(Date.now());
}

// An Istanbul calendar day spans parts of two UTC dates.
export function utcDates(date: string) {
  return [shiftDate(date, -1), date];
}

export function shiftDate(date: string, amount: number): string {
  const value = new Date(date + 'T12:00:00Z');
  value.setUTCDate(value.getUTCDate() + amount);
  return value.toISOString().slice(0, 10);
}

export function formatDate(date: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('ar', options).format(new Date(`${date}T12:00:00`));
}

export function formatLongDate(date: string): string {
  return formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' });
}
