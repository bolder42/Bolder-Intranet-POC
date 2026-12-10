"use client";

import { useRef } from "react";
import type { TaskStatus } from "@bolder/shared";

import type { TaskListItem } from "./task-types";
import { priorityLabel, STATUS_COLUMNS } from "./task-utils";
import { UserAvatar } from "@/components/user/user-avatar";
import { useI18n } from "@/lib/i18n";

export interface TaskCardProps {
  task: TaskListItem;
  /** Creation ordinal inside the project: 1 = the first task of the project. */
  number: number;
  dragging: boolean;
  onDragStart: (taskId: number | null) => void;
  onMove: (taskId: number, status: TaskStatus) => void;
  onOpen: (task: TaskListItem) => void;
}

/**
 * A single kanban card.
 *
 * Layout: task number + assignee photo(s) in the top row, title, then the
 * priority flag below the title. The description and dates live in the
 * detail view, not on the board. The status select is the
 * keyboard-accessible way to move the card between columns and performs
 * the same move as drag-and-drop.
 */
export function TaskCard({ task, number, dragging, onDragStart, onMove, onOpen }: TaskCardProps) {
  const { t } = useI18n();
  const priority = task.priority ?? "medium";
  // A finished drag must not be read as a click, or dropping a card would
  // open the detail view on top of the board.
  const dragEndedAt = useRef(0);

  function handleCardClick(): void {
    if (Date.now() - dragEndedAt.current < 300) return;
    onOpen(task);
  }

  return (
    <article
      className={`task-card task-card-status-${task.status}${dragging ? " task-card-dragging" : ""}`}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", String(task.id));
        onDragStart(task.id);
      }}
      onDragEnd={() => {
        dragEndedAt.current = Date.now();
        onDragStart(null);
      }}
      onClick={handleCardClick}
      aria-label={task.title}
    >
      {number > 0 || task.assignee ? (
        <div className="task-card-top">
          {number > 0 ? <span className="task-card-number">#{number}</span> : null}
          {task.assignee ? (
            <span
              className="task-card-assignees"
              role="img"
              aria-label={t("tasks.card.assignedTo", { name: task.assignee.name })}
              title={task.assignee.name}
            >
              <UserAvatar name={task.assignee.name} image={task.assignee.image} size={27} />
            </span>
          ) : null}
        </div>
      ) : null}
      <h3 className="task-card-heading">
        <button
          type="button"
          className="task-card-title"
          onClick={(event) => {
            event.stopPropagation();
            onOpen(task);
          }}
        >
          {task.title}
        </button>
        {/* Hidden until hover/focus: the card opens the read-only detail. */}
        <span className="task-card-open" aria-hidden="true">
          →
        </span>
      </h3>
      <span className={`task-priority task-priority-${priority}`}>
        {priorityLabel(priority, t)}
      </span>
      <label className="task-card-move" onClick={(event) => event.stopPropagation()}>
        <span>{t("tasks.card.moveTo")}</span>
        <select
          aria-label={t("tasks.card.moveLabel", { title: task.title })}
          value={task.status}
          onChange={(event) => onMove(task.id, event.target.value as TaskStatus)}
        >
          {STATUS_COLUMNS.map((column) => (
            <option key={column.key} value={column.key}>
              {t(column.labelKey)}
            </option>
          ))}
        </select>
      </label>
    </article>
  );
}
