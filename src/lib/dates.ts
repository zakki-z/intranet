import {
  addDays,
  differenceInCalendarDays,
  format,
  formatDistanceToNowStrict,
  isToday,
  isTomorrow,
  isYesterday,
  parseISO,
  startOfDay,
} from "date-fns";

// All "now" reads go through here so components stay pure.
export function now(): Date {
  return new Date();
}

export function todayKey(): string {
  return format(now(), "yyyy-MM-dd");
}

/** ISO timestamp `days` from today at the given local time. */
export function daysFromNow(days: number, hour = 9, minute = 0): string {
  const d = startOfDay(addDays(now(), days));
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

/** Calendar day key (`yyyy-MM-dd`) `days` from today. */
export function dayFromNow(days: number): string {
  return format(addDays(now(), days), "yyyy-MM-dd");
}

/** The weekday `n` working days from today (negative for the past). */
export function workdayFromNow(n: number): string {
  let d = now();
  let left = Math.abs(n);
  const step = n < 0 ? -1 : 1;
  while (left > 0) {
    d = addDays(d, step);
    const day = d.getDay();
    if (day !== 0 && day !== 6) left -= 1;
  }
  return format(d, "yyyy-MM-dd");
}

export function toDate(value: string): Date {
  return parseISO(value);
}

export function formatDate(value: string, pattern = "d MMM yyyy"): string {
  return format(parseISO(value), pattern);
}

export function formatShort(value: string): string {
  return format(parseISO(value), "d MMM");
}

export function formatTime(value: string): string {
  return format(parseISO(value), "HH:mm");
}

export function relative(value: string): string {
  const d = parseISO(value);
  const diff = Math.abs(now().getTime() - d.getTime());
  if (diff < 60_000) return "just now";
  return formatDistanceToNowStrict(d, { addSuffix: true });
}

export function friendlyDay(value: string): string {
  const d = parseISO(value);
  if (isToday(d)) return "Today";
  if (isTomorrow(d)) return "Tomorrow";
  if (isYesterday(d)) return "Yesterday";
  return format(d, "EEE d MMM");
}

export function daysUntil(value: string): number {
  return differenceInCalendarDays(parseISO(value), now());
}

/** Working days between two calendar days, inclusive. */
export function workingDaysBetween(start: string, end: string): number {
  let d = parseISO(start);
  const last = parseISO(end);
  let count = 0;
  while (d <= last) {
    const day = d.getDay();
    if (day !== 0 && day !== 6) count += 1;
    d = addDays(d, 1);
  }
  return count;
}

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const ISO_FULL = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;

/**
 * Shift every ISO date string in a JSON value by `days`. Used when the demo is
 * reopened on a later day, so saved state keeps the same relative timeline.
 */
export function shiftDates<T>(value: T, days: number): T {
  if (days === 0) return value;
  const walk = (v: unknown): unknown => {
    if (typeof v === "string") {
      if (ISO_DAY.test(v)) return format(addDays(parseISO(v), days), "yyyy-MM-dd");
      if (ISO_FULL.test(v)) return addDays(new Date(v), days).toISOString();
      return v;
    }
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") {
      const out: Record<string, unknown> = {};
      for (const [k, inner] of Object.entries(v)) out[k] = walk(inner);
      return out;
    }
    return v;
  };
  return walk(value) as T;
}
