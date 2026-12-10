import type { TaskPriority, TaskStatus } from "@bolder/shared";

import type { Locale } from "@/lib/i18n/config";
import type { TFunction } from "@/lib/i18n/translate";

import type { TaskListItem } from "./task-types";

export interface StatusColumn {
  key: TaskStatus;
  /** Translation key for the visible label. */
  labelKey:
    | "tasks.status.backlog"
    | "tasks.status.todo"
    | "tasks.status.doing"
    | "tasks.status.done";
}

/** Kanban stays minimal for the POC: Backlog / To Do / Doing / Done. */
export const STATUS_COLUMNS: StatusColumn[] = [
  { key: "backlog", labelKey: "tasks.status.backlog" },
  { key: "todo", labelKey: "tasks.status.todo" },
  { key: "doing", labelKey: "tasks.status.doing" },
  { key: "done", labelKey: "tasks.status.done" },
];

const PRIORITY_KEYS: Record<
  TaskPriority,
  "tasks.priority.low" | "tasks.priority.medium" | "tasks.priority.high"
> = {
  low: "tasks.priority.low",
  medium: "tasks.priority.medium",
  high: "tasks.priority.high",
};

const STATUS_KEYS: Record<TaskStatus, StatusColumn["labelKey"]> = {
  backlog: "tasks.status.backlog",
  todo: "tasks.status.todo",
  doing: "tasks.status.doing",
  done: "tasks.status.done",
};

/** Localized label for a per-task priority flag (default: Medium). */
export function priorityLabel(
  priority: TaskPriority | null | undefined,
  t: TFunction,
): string {
  return t(PRIORITY_KEYS[priority ?? "medium"]);
}

/** Localized label for a board stage. */
export function statusLabel(status: TaskStatus, t: TFunction): string {
  return t(STATUS_KEYS[status]);
}

/**
 * The per-project creation ordinal of every task: the first task ever
 * created in a project is #1, the second one #2, and so on.
 *
 * The global `tasks.id` counts every task of every project, so it is not the
 * number a user expects to see on a board. Ids grow with the insert order,
 * so sorting a project's tasks by id reproduces its creation order.
 */
export function projectTaskNumbers(tasks: TaskListItem[]): Map<number, number> {
  const numbers = new Map<number, number>();
  for (const task of [...tasks].sort((a, b) => a.id - b.id)) {
    numbers.set(task.id, numbers.size + 1);
  }
  return numbers;
}

/** The creation ordinal of one task inside its project (0 when unknown). */
export function taskOrdinal(numbers: Map<number, number>, taskId: number): number {
  return numbers.get(taskId) ?? 0;
}

export function groupByStatus(tasks: TaskListItem[]): Record<TaskStatus, TaskListItem[]> {
  const groups: Record<TaskStatus, TaskListItem[]> = { backlog: [], todo: [], doing: [], done: [] };
  for (const task of tasks) {
    groups[task.status].push(task);
  }
  return groups;
}

export interface TaskCounts {
  total: number;
  done: number;
  percent: number;
}

export function taskCounts(tasks: TaskListItem[]): TaskCounts {
  const total = tasks.length;
  const done = tasks.filter((task) => task.status === "done").length;
  return { total, done, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

export type DueTone = "overdue" | "soon" | "none";

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfToday(): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now.getTime();
}

/**
 * Pure date-based tone for the due-date line. Overdue (past days) renders in
 * the danger token; due within the next two days renders in amber.
 */
export function dueTone(dueAt: number | null): DueTone {
  if (dueAt === null) return "none";
  if (dueAt < startOfToday()) return "overdue";
  if (dueAt - Date.now() <= 2 * DAY_MS) return "soon";
  return "none";
}

function localeTag(locale: Locale | undefined): string {
  return locale === "pt" ? "pt-BR" : "en-GB";
}

/** Due dates are shown in day/month/year form for the account language. */
export function formatDueDate(dueAt: number, locale?: Locale): string {
  return new Date(dueAt).toLocaleDateString(localeTag(locale), { timeZone: "UTC" });
}

/** The creation date uses the same day/month/year convention as due dates. */
export function formatCreatedAt(createdAt: number, locale?: Locale): string {
  return new Date(createdAt).toLocaleDateString(localeTag(locale), { timeZone: "UTC" });
}

/** `<input type="date">` value (yyyy-mm-dd) for a stored timestamp. */
export function dueAtToDateInput(dueAt: number | null): string {
  if (dueAt === null) return "";
  return new Date(dueAt).toISOString().slice(0, 10);
}

/** Date-input value back to a UTC-midnight timestamp, or null when empty. */
export function dateInputToDueAt(value: string): number | null {
  if (value.trim() === "") return null;
  const parsed = Date.parse(`${value}T00:00:00.000Z`);
  return Number.isNaN(parsed) ? null : parsed;
}
