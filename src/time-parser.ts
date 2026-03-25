export function parseTime(input: string): Date | null {
  const now = new Date();

  // Relative: +N
  const relMatch = input.match(/^\+(\d+)$/);
  if (relMatch) {
    const mins = parseInt(relMatch[1], 10);
    return new Date(now.getTime() + mins * 60 * 1000);
  }

  // HH:MM
  const timeMatch = input.match(/^(\d{1,2}):(\d{2})$/);
  if (timeMatch) {
    const h = parseInt(timeMatch[1], 10);
    const m = parseInt(timeMatch[2], 10);
    if (h > 23 || m > 59) return null;
    const d = new Date(now);
    d.setHours(h, m, 0, 0);
    if (d <= now) d.setDate(d.getDate() + 1); // next occurrence
    return d;
  }

  // Vague times
  const lower = input.toLowerCase();
  if (lower === 'tomorrow') {
    const d = new Date(now);
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    return d;
  }
  if (lower === 'morning') {
    const d = new Date(now);
    d.setHours(8, 0, 0, 0);
    if (d <= now) d.setDate(d.getDate() + 1);
    return d;
  }
  if (lower === 'afternoon') {
    const d = new Date(now);
    d.setHours(14, 0, 0, 0);
    if (d <= now) d.setDate(d.getDate() + 1);
    return d;
  }
  if (lower === 'night' || lower === 'evening') {
    const d = new Date(now);
    d.setHours(20, 0, 0, 0);
    if (d <= now) d.setDate(d.getDate() + 1);
    return d;
  }

  return null;
}

export function formatDateTime(date: Date): string {
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function toISOString(date: Date): string {
  return date.toISOString().replace('T', ' ').slice(0, 19);
}
