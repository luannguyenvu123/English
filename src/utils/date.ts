const WEEKDAY_LABELS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export function toDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, amount: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

export interface DayActivity {
  key: string;
  label: string;
  date: Date;
  count: number;
  isToday: boolean;
}

/** 7 ngày gần nhất, kết thúc bằng hôm nay. */
export function getLastSevenDays(
  activityByDay: Record<string, number>,
  now: Date = new Date()
): DayActivity[] {
  const today = startOfDay(now);
  const days: DayActivity[] = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = addDays(today, -offset);
    const key = toDateKey(date);
    days.push({
      key,
      label: WEEKDAY_LABELS[date.getDay()],
      date,
      count: activityByDay[key] ?? 0,
      isToday: offset === 0,
    });
  }

  return days;
}

export function getStreak(activityByDay: Record<string, number>, now: Date = new Date()): number {
  let cursor = startOfDay(now);

  if (!activityByDay[toDateKey(cursor)]) {
    cursor = addDays(cursor, -1);
  }

  let streak = 0;
  while ((activityByDay[toDateKey(cursor)] ?? 0) > 0) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function getGreeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 11) return 'Chào buổi sáng';
  if (hour < 14) return 'Chào buổi trưa';
  if (hour < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}

export function formatDurationMs(ms: number): string {
  if (ms < 60_000) {
    return `${(ms / 1000).toFixed(1)} giây`;
  }
  const minutes = Math.floor(ms / 60_000);
  const seconds = Math.round((ms % 60_000) / 1000);
  return `${minutes} phút ${seconds} giây`;
}
