import type { ScheduleItem } from "@bolder/shared";

import type { Locale } from "@/lib/i18n/config";
import { translate } from "@/lib/i18n/translate";

function localeTag(locale: Locale | undefined): string {
  return locale === "pt" ? "pt-BR" : "en-GB";
}

/** Formats a timestamp as a `yyyy-mm-dd` key in UTC. */
export function toDateKey(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/** Formats a timestamp as a `yyyy-mm` month key in UTC. */
export function toMonthKey(ms: number): string {
  return new Date(ms).toISOString().slice(0, 7);
}

/** Human-readable calendar date, always rendered in UTC. */
export function formatDate(ms: number, locale?: Locale): string {
  return new Date(ms).toLocaleDateString(localeTag(locale), { timeZone: "UTC" });
}

/** Human-readable month label, e.g. `November 2026`. */
export function formatMonth(month: string, locale?: Locale): string {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(Date.UTC(year ?? 0, (monthNumber ?? 1) - 1, 1)).toLocaleDateString(
    localeTag(locale),
    {
      timeZone: "UTC",
      month: "long",
      year: "numeric",
    },
  );
}

/** Returns the `yyyy-mm` key `delta` months away from `month`. */
export function addMonths(month: string, delta: number): string {
  const [year, monthNumber] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year ?? 0, (monthNumber ?? 1) - 1 + delta, 1));
  return date.toISOString().slice(0, 7);
}

export interface CalendarDay {
  /** `yyyy-mm-dd` key in UTC. */
  key: string;
  day: number;
  inMonth: boolean;
}

/**
 * Builds a fixed six-week (42 day) grid, padded with the trailing days of the
 * previous month and the leading days of the next one. Weeks start on Monday.
 */
export function buildMonthGrid(month: string): CalendarDay[] {
  const [year, monthNumber] = month.split("-").map(Number);
  const firstOfMonth = new Date(Date.UTC(year ?? 0, (monthNumber ?? 1) - 1, 1));
  const offset = (firstOfMonth.getUTCDay() + 6) % 7; // Monday = 0
  const start = Date.UTC(year ?? 0, (monthNumber ?? 1) - 1, 1 - offset);

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start + index * 86_400_000);
    return {
      key: date.toISOString().slice(0, 10),
      day: date.getUTCDate(),
      inMonth: date.getUTCMonth() === (monthNumber ?? 1) - 1,
    };
  });
}

export interface ScheduleGroups {
  overdue: ScheduleItem[];
  upcoming: ScheduleItem[];
  past: ScheduleItem[];
}

/**
 * Splits items into overdue deadlines, upcoming items and past milestones.
 * `today` is a `yyyy-mm-dd` UTC key; ISO date strings compare lexicographically.
 */
export function groupScheduleItems(items: ScheduleItem[], today: string): ScheduleGroups {
  const overdue: ScheduleItem[] = [];
  const upcoming: ScheduleItem[] = [];
  const past: ScheduleItem[] = [];

  for (const item of items) {
    if (toDateKey(item.dueAt) >= today) upcoming.push(item);
    else if (item.kind === "deadline") overdue.push(item);
    else past.push(item);
  }

  upcoming.sort((a, b) => a.dueAt - b.dueAt);
  overdue.sort((a, b) => b.dueAt - a.dueAt);
  past.sort((a, b) => b.dueAt - a.dueAt);

  return { overdue, upcoming, past };
}

/** Maximum number of list entries shown per page inside a group. */
export const SCHEDULE_PAGE_SIZE = 5;

export interface Paginated<T> {
  page: number;
  totalPages: number;
  items: T[];
}

/**
 * Slices `items` into a single page and clamps the requested page into
 * `[1, totalPages]`, so stale page state (for example after deleting the last
 * entry of the last page) never renders an empty view.
 */
export function paginate<T>(
  items: T[],
  page: number,
  pageSize: number = SCHEDULE_PAGE_SIZE,
): Paginated<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const requested = Math.trunc(page) || 1;
  const safePage = Math.min(Math.max(1, requested), totalPages);
  const start = (safePage - 1) * pageSize;

  return { page: safePage, totalPages, items: items.slice(start, start + pageSize) };
}

/** Type filter shown in the Schedule toolbar. */
export type ScheduleKindFilter = "all" | ScheduleItem["kind"];

/**
 * Applies the toolbar filters. The query is case-insensitive and matches both
 * the title and the description; an empty query matches everything.
 */
export function filterScheduleItems(
  items: ScheduleItem[],
  kind: ScheduleKindFilter,
  query: string,
): ScheduleItem[] {
  const needle = query.trim().toLowerCase();

  return items.filter((item) => {
    if (kind !== "all" && item.kind !== kind) return false;
    if (!needle) return true;

    return (
      item.title.toLowerCase().includes(needle) ||
      (item.description ?? "").toLowerCase().includes(needle)
    );
  });
}

/** Whole UTC days between the project deadline and the `yyyy-mm-dd` today key. */
function deadlineDays(deadline: number, today: string): number {
  const deadlineKey = toDateKey(deadline);
  const start = Date.parse(`${today}T00:00:00Z`);
  const end = Date.parse(`${deadlineKey}T00:00:00Z`);
  return Math.round((end - start) / 86_400_000);
}

/** True when the read-only project deadline is strictly before today (UTC). */
export function isDeadlineOverdue(deadline: number, today: string): boolean {
  return deadlineDays(deadline, today) < 0;
}

/** Human-readable countdown, e.g. `12 days left`, `due today`, `3 days overdue`. */
export function formatDeadlineRemaining(
  deadline: number,
  today: string,
  locale?: Locale,
): string {
  const days = deadlineDays(deadline, today);

  if (days === 0) return translate(locale ?? "en", "schedule.deadline.today");
  if (days === 1) return translate(locale ?? "en", "schedule.deadline.oneDayLeft");
  if (days > 1) return translate(locale ?? "en", "schedule.deadline.daysLeft", { count: days });
  if (days === -1) return translate(locale ?? "en", "schedule.deadline.oneDayOverdue");
  return translate(locale ?? "en", "schedule.deadline.daysOverdue", { count: Math.abs(days) });
}
