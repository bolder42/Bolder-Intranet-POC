"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@bolder/ui";
import type { TaskStatus } from "@bolder/shared";

import type { BoardMember, TaskListItem } from "./task-types";
import { groupByStatus, projectTaskNumbers, STATUS_COLUMNS, taskCounts, taskOrdinal } from "./task-utils";
import { dateInputToDueAt } from "./task-utils";
import { createTask, deleteTask, listTasks, moveTaskStatus, updateTask } from "./tasks-api";
import type { TaskFormValues } from "./task-form";
import { TaskForm } from "./task-form";
import { TaskCard } from "./task-card";
import { TaskDetail } from "./task-detail";
import { useI18n } from "@/lib/i18n";
import "./kanban.css";

export interface KanbanBoardProps {
  projectId: string;
  initialTasks: TaskListItem[];
  members: BoardMember[];
}

type DialogState =
  | { mode: "create"; status: TaskStatus }
  | { mode: "detail"; task: TaskListItem }
  /** `fromDetail` sends Cancel back to the detail view instead of closing. */
  | { mode: "edit"; task: TaskListItem; fromDetail: boolean }
  | null;

function valuesToCreatePayload(values: TaskFormValues, status: TaskStatus) {
  return {
    title: values.title,
    description: values.description === "" ? undefined : values.description,
    status,
    priority: values.priority,
    assigneeId: values.assigneeId,
    dueAt: dateInputToDueAt(values.dueDate),
  };
}

/**
 * Client kanban board. The server page fetches the first paint; every move,
 * create, edit, delete and retry below runs against the typed Tasks RPC with
 * optimistic updates and rollback on failure.
 *
 * Clicking a card opens the read-only detail view; the edit form is one
 * click further, from the detail view's "Edit task" button.
 */
export function KanbanBoard({ projectId, initialTasks, members }: KanbanBoardProps) {
  const { t } = useI18n();
  const [tasks, setTasks] = useState<TaskListItem[]>(initialTasks);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [dropTarget, setDropTarget] = useState<TaskStatus | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // The board lists the tasks in the same order as their numbers: by id,
  // which is the order they were created in. The `#` of a task is its
  // creation ordinal inside THIS project, not the global `tasks.id` — one
  // map, computed once for the whole board.
  const orderedTasks = useMemo(() => [...tasks].sort((a, b) => a.id - b.id), [tasks]);
  const groups = useMemo(() => groupByStatus(orderedTasks), [orderedTasks]);
  const counts = useMemo(() => taskCounts(tasks), [tasks]);
  const taskNumbers = useMemo(() => projectTaskNumbers(tasks), [tasks]);
  const editingTask =
    dialog?.mode === "edit" ? (tasks.find((task) => task.id === dialog.task.id) ?? dialog.task) : null;
  const detailTask =
    dialog?.mode === "detail"
      ? (tasks.find((task) => task.id === dialog.task.id) ?? dialog.task)
      : null;

  // The panel takes focus when it opens, and Escape always closes it.
  useEffect(() => {
    if (!dialog) return;
    dialogRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setDialog(null);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [dialog]);

  function readDropId(event: React.DragEvent): number | null {
    const raw = event.dataTransfer.getData("text/plain");
    const id = Number(raw);
    if (raw.trim() === "" || Number.isNaN(id)) return draggedId;
    return id;
  }

  async function handleMove(taskId: number, status: TaskStatus): Promise<void> {
    const current = tasks.find((task) => task.id === taskId);
    if (!current || current.status === status) return;
    const snapshot = tasks;
    setTasks(snapshot.map((task) => (task.id === taskId ? { ...task, status } : task)));
    setError(null);
    try {
      const updated = await moveTaskStatus(projectId, taskId, status);
      setTasks((prev) => prev.map((task) => (task.id === taskId ? updated : task)));
    } catch {
      setTasks(snapshot);
      setError(t("tasks.errors.move"));
    }
  }

  async function handleRefresh(): Promise<void> {
    setRefreshing(true);
    setError(null);
    try {
      setTasks(await listTasks(projectId));
    } catch {
      setError(t("tasks.errors.load"));
    } finally {
      setRefreshing(false);
    }
  }

  async function handleCreate(values: TaskFormValues, status: TaskStatus): Promise<void> {
    setSaving(true);
    setError(null);
    try {
      const created = await createTask(projectId, valuesToCreatePayload(values, status));
      setTasks((prev) => [...prev, created]);
      setDialog(null);
    } catch {
      setError(t("tasks.errors.create"));
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdate(taskId: number, values: TaskFormValues): Promise<void> {
    setSaving(true);
    setError(null);
    try {
      const updated = await updateTask(projectId, taskId, {
        title: values.title,
        description: values.description === "" ? null : values.description,
        priority: values.priority,
        assigneeId: values.assigneeId,
        dueAt: dateInputToDueAt(values.dueDate),
      });
      setTasks((prev) => prev.map((task) => (task.id === taskId ? updated : task)));
      setDialog(null);
    } catch {
      setError(t("tasks.errors.save"));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(taskId: number): Promise<void> {
    setDeleting(true);
    setError(null);
    try {
      await deleteTask(projectId, taskId);
      setTasks((prev) => prev.filter((task) => task.id !== taskId));
      setDialog(null);
    } catch {
      setError(t("tasks.errors.delete"));
    } finally {
      setDeleting(false);
    }
  }

  const dialogTitle =
    dialog?.mode === "create"
      ? t("tasks.createTitle")
      : dialog?.mode === "detail"
        ? t("tasks.detailsTitle")
        : t("tasks.editTitle");

  return (
    <section className="kanban" aria-label={t("tasks.board")}>
      <div className="kanban-top">
        <div>
          <h1>{t("tasks.title")}</h1>
          <p className="kanban-sub">{t("tasks.subtitle")}</p>
        </div>
        <Button type="button" onClick={() => setDialog({ mode: "create", status: "todo" })}>
          {t("tasks.new")}
        </Button>
      </div>

      {error ? (
        <div className="kanban-error" role="alert">
          <p>{error}</p>
          <Button type="button" variant="secondary" onClick={handleRefresh} disabled={refreshing}>
            {refreshing ? t("common.retrying") : t("common.tryAgain")}
          </Button>
        </div>
      ) : null}

      <div className="kanban-summary" aria-label={t("tasks.summary.aria")}>
        <p className="kanban-summary-text">
          <strong>{t("tasks.summary.doneOf", { done: counts.done, total: counts.total })}</strong>
          <span aria-hidden="true"> · </span>
          <span>
            {t("tasks.summary.breakdown", {
              backlog: groups.backlog.length,
              todo: groups.todo.length,
              doing: groups.doing.length,
              done: groups.done.length,
            })}
          </span>
        </p>
        <div
          className="kanban-progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={counts.percent}
          aria-label={t("tasks.progressLabel", { percent: counts.percent })}
        >
          <div className="kanban-progress-fill" style={{ width: `${counts.percent}%` }} />
        </div>
      </div>

      {refreshing ? (
        <p className="kanban-loading" role="status">
          {t("tasks.loading")}
        </p>
      ) : null}

      <div className="kanban-columns">
        {STATUS_COLUMNS.map((column) => {
          const columnTasks = groups[column.key];
          const columnLabel = t(column.labelKey);
          return (
            <section
              key={column.key}
              aria-label={columnLabel}
              className={`kanban-column kanban-column-${column.key}${
                dropTarget === column.key ? " kanban-column-drop" : ""
              }`}
              onDragOver={(event) => {
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                setDropTarget(column.key);
              }}
              onDragLeave={() => setDropTarget((prev) => (prev === column.key ? null : prev))}
              onDrop={(event) => {
                event.preventDefault();
                const id = readDropId(event);
                setDropTarget(null);
                setDraggedId(null);
                if (id !== null) void handleMove(id, column.key);
              }}
            >
              <header className="kanban-column-head">
                <span className={`kanban-dot kanban-dot-${column.key}`} aria-hidden="true" />
                <h2>{columnLabel}</h2>
                <span
                  className="kanban-count"
                  aria-label={
                    columnTasks.length === 1
                      ? t("tasks.column.countOne", {
                          count: columnTasks.length,
                          column: columnLabel,
                        })
                      : t("tasks.column.countOther", {
                          count: columnTasks.length,
                          column: columnLabel,
                        })
                  }
                >
                  {columnTasks.length}
                </span>
                <button
                  type="button"
                  className="kanban-add"
                  aria-label={t("tasks.column.add", { column: columnLabel })}
                  onClick={() => setDialog({ mode: "create", status: column.key })}
                >
                  +
                </button>
              </header>
              <div className="kanban-cards">
                {columnTasks.length === 0 ? (
                  <p className="kanban-empty">{t("tasks.empty")}</p>
                ) : (
                  columnTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      number={taskOrdinal(taskNumbers, task.id)}
                      dragging={draggedId === task.id}
                      onDragStart={setDraggedId}
                      onMove={(taskId, status) => void handleMove(taskId, status)}
                      onOpen={(open) => setDialog({ mode: "detail", task: open })}
                    />
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>

      {dialog ? (
        <div className="kanban-overlay" onClick={() => (saving || deleting ? null : setDialog(null))}>
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={dialogTitle}
            tabIndex={-1}
            className={`kanban-dialog ${
              dialog.mode === "detail" ? "kanban-dialog-detail" : "kanban-dialog-form"
            }`}
            onClick={(event) => event.stopPropagation()}
          >
            {dialog.mode === "create" ? (
              <TaskForm
                key="create"
                heading={t("tasks.createHeading")}
                members={members}
                submitLabel={t("tasks.submitCreate")}
                pending={saving}
                serverError={null}
                onSubmit={(values) => void handleCreate(values, dialog.status)}
                onCancel={() => setDialog(null)}
              />
            ) : dialog.mode === "detail" && detailTask ? (
              <TaskDetail
                task={detailTask}
                number={taskOrdinal(taskNumbers, detailTask.id)}
                onEdit={(open) => setDialog({ mode: "edit", task: open, fromDetail: true })}
                onClose={() => setDialog(null)}
              />
            ) : editingTask ? (
              <TaskForm
                key={editingTask.id}
                heading={t("tasks.editHeading")}
                members={members}
                submitLabel={t("tasks.submitSave")}
                pending={saving}
                serverError={null}
                initial={{
                  title: editingTask.title,
                  description: editingTask.description,
                  priority: editingTask.priority ?? "medium",
                  assigneeId: editingTask.assigneeId,
                  dueAt: editingTask.dueAt,
                }}
                onSubmit={(values) => void handleUpdate(editingTask.id, values)}
                onCancel={() =>
                  dialog.mode === "edit" && dialog.fromDetail
                    ? setDialog({ mode: "detail", task: editingTask })
                    : setDialog(null)
                }
                onDelete={() => void handleDelete(editingTask.id)}
                deleting={deleting}
              />
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
