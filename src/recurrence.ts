import { toISOString } from './time-parser';

export function nextWeekDay(dayOfWeek: number, time: string): string {
  const [h, m] = time.split(':').map(Number);
  const now = new Date();
  const d = new Date(now);
  d.setHours(h, m, 0, 0);
  // How many days until target weekday?
  let diff = (dayOfWeek - now.getDay() + 7) % 7;
  // If same day but time has already passed (or equals now), go to next week
  if (diff === 0 && d <= now) diff = 7;
  d.setDate(now.getDate() + diff);
  return toISOString(d);
}

export function nextMonthDay(dayOfMonth: number, time: string): string {
  const [h, m] = time.split(':').map(Number);
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), dayOfMonth, h, m, 0);
  if (d <= now) d.setMonth(d.getMonth() + 1);
  return toISOString(d);
}
