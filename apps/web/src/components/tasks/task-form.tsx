"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Input } from "@bolder/ui";
import type { TaskPriority } from "@bolder/shared";

import { Markdown } from "./markdown";
import type { BoardMember } from "./task-types";
import { dueAtToDateInput } from "./task-utils";
import { useI18n } from "@/lib/i18n";

export interface TaskFormValues {
  title: string;
  description: string;
  priority: TaskPriority;
  assigneeId: number | null;
  dueDate: string;
}

export interface TaskFormInitial {
  title: string;
  description: string | null;
  priority: TaskPriority;
  assigneeId: number | null;
  dueAt: number | null;
}

export interface TaskFormProps {
  heading: string;
  members: BoardMember[];
  submitLabel: string;
  pending: boolean;
  serverError: string | null;
  initial?: TaskFormInitial | undefined;
  onSubmit: (values: TaskFormValues) => void;
  onCancel: () => void;
  /** Present only when editing: enables the confirmed-delete section. */
  onDelete?: (() => void) | undefined;
  deleting?: boolean | undefined;
}

/** The description box grows with the text, up to a comfortable ceiling. */
const MIN_DESCRIPTION_HEIGHT = 200;
const MAX_DESCRIPTION_HEIGHT = 520;

function resizeDescription(element: HTMLTextAreaElement | null): void {
  if (!element) return;
  element.style.height = "auto";
  const next = Math.min(Math.max(element.scrollHeight, MIN_DESCRIPTION_HEIGHT), MAX_DESCRIPTION_HEIGHT);
  element.style.height = `${next}px`;
}

/**
 * Shared create/edit form. Covers every editable field except status, which
 * lives on the card (select) and in drag-and-drop. Delete mirrors the
 * two-step confirm UX of the project delete control.
 *
 * The description is a Markdown source: the box grows as you type and a
 * preview tab renders it the same way the detail view does.
 */
export function TaskForm({
  heading,
  members,
  submitLabel,
  pending,
  serverError,
  initial,
  onSubmit,
  onCancel,
  onDelete,
  deleting = false,
}: TaskFormProps) {
  const { t } = useI18n();
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [description, setDescription] = useState(initial?.description ?? "");
  const [preview, setPreview] = useState(false);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  // Size the description box to its content: once on mount, again whenever
  // the preview is left (a hidden textarea has no height to measure).
  useEffect(() => {
    resizeDescription(descriptionRef.current);
  }, [preview]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title") ?? "").trim();
    if (title === "") {
      setFormError(t("tasks.form.titleRequired"));
      return;
    }
    setFormError(null);
    const assigneeRaw = String(data.get("assigneeId") ?? "");
    const priorityRaw = String(data.get("priority") ?? "medium");
    const priority: TaskPriority =
      priorityRaw === "low" || priorityRaw === "high" ? priorityRaw : "medium";
    onSubmit({
      title,
      description: String(data.get("description") ?? ""),
      priority,
      assigneeId: assigneeRaw === "" ? null : Number(assigneeRaw),
      dueDate: String(data.get("dueDate") ?? ""),
    });
  }

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate={false}>
      <header className="task-form-head">
        <h2>{heading}</h2>
        <button
          type="button"
          className="task-form-close"
          onClick={onCancel}
          aria-label={t("tasks.form.close")}
        >
          <span aria-hidden="true">×</span>
        </button>
      </header>

      <div className="task-form-body">
        <Input
          label={t("tasks.form.title")}
          name="title"
          required
          maxLength={200}
          defaultValue={initial?.title ?? ""}
          placeholder={t("tasks.form.titlePlaceholder")}
          className="task-form-title-input"
        />

        <div className="task-form-field">
          <div className="task-form-label-row">
            <label htmlFor="task-description">{t("tasks.form.description")}</label>
            <div
              className="task-form-tabs"
              role="group"
              aria-label={t("tasks.form.descriptionView")}
            >
              <button
                type="button"
                className="task-form-tab"
                aria-pressed={!preview}
                onClick={() => setPreview(false)}
              >
                {t("tasks.form.write")}
              </button>
              <button
                type="button"
                className="task-form-tab"
                aria-pressed={preview}
                onClick={() => setPreview(true)}
              >
                {t("tasks.form.preview")}
              </button>
            </div>
          </div>
          <textarea
            id="task-description"
            ref={descriptionRef}
            name="description"
            rows={8}
            value={description}
            hidden={preview}
            onChange={(event) => {
              setDescription(event.target.value);
              resizeDescription(event.target);
            }}
            placeholder={t("tasks.form.descriptionPlaceholder")}
          />
          <div className="task-form-preview" hidden={!preview}>
            {description.trim() === "" ? (
              <p className="task-form-preview-empty">{t("tasks.form.previewEmpty")}</p>
            ) : (
              <Markdown>{description}</Markdown>
            )}
          </div>
          <p className="task-form-hint">
            {t("tasks.form.markdownPrefix")} <strong>{t("tasks.form.markdownBold")}</strong>,{" "}
            <em>{t("tasks.form.markdownItalic")}</em>, <code>{t("tasks.form.markdownCode")}</code>,{" "}
            {t("tasks.form.markdownRest")}
          </p>
        </div>

        <div className="task-form-grid">
          <label className="task-form-field">
            <span>{t("tasks.form.assignee")}</span>
            <select name="assigneeId" defaultValue={initial?.assigneeId?.toString() ?? ""}>
              <option value="">{t("tasks.form.unassigned")}</option>
              {members.map((member) => (
                <option key={member.user.id} value={member.user.id}>
                  {member.user.name}
                </option>
              ))}
            </select>
          </label>
          <label className="task-form-field">
            <span>{t("tasks.form.dueDate")}</span>
            <input
              type="date"
              name="dueDate"
              defaultValue={dueAtToDateInput(initial?.dueAt ?? null)}
            />
          </label>
          <label className="task-form-field">
            <span>{t("tasks.form.priority")}</span>
            <select name="priority" defaultValue={initial?.priority ?? "medium"}>
              <option value="low">{t("tasks.priority.low")}</option>
              <option value="medium">{t("tasks.priority.medium")}</option>
              <option value="high">{t("tasks.priority.high")}</option>
            </select>
          </label>
        </div>

        {formError ? (
          <p role="alert" className="task-form-error">
            {formError}
          </p>
        ) : null}
        {serverError ? (
          <p role="alert" className="task-form-error">
            {serverError}
          </p>
        ) : null}

        {onDelete ? (
          <div className="task-form-danger">
            {!confirmingDelete ? (
              <Button
                type="button"
                variant="secondary"
                disabled={pending || deleting}
                onClick={() => setConfirmingDelete(true)}
              >
                {t("tasks.form.delete")}
              </Button>
            ) : (
              <div>
                <p>{t("tasks.form.deleteConfirm")}</p>
                <div className="task-form-actions">
                  <Button type="button" disabled={deleting} onClick={onDelete}>
                    {deleting ? t("common.deleting") : t("tasks.form.confirmDelete")}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={deleting}
                    onClick={() => setConfirmingDelete(false)}
                  >
                    {t("tasks.form.keep")}
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>

      <div className="task-form-actions">
        <Button type="submit" disabled={pending}>
          {pending ? t("common.saving") : submitLabel}
        </Button>
        <Button type="button" variant="secondary" disabled={pending} onClick={onCancel}>
          {t("common.cancel")}
        </Button>
      </div>
    </form>
  );
}
