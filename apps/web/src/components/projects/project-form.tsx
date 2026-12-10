"use client";

import { useActionState } from "react";
import { Button, Input } from "@bolder/ui";
import type { Project, UserPublic } from "@bolder/shared";
import { saveProject } from "@/app/app/projects/actions";
import { UserAvatar } from "@/components/user/user-avatar";
import { useI18n } from "@/lib/i18n";
import { getRoleLabel } from "@/lib/utils";

export function ProjectForm({
  project,
  candidates = [],
}: {
  project?: Project;
  candidates?: UserPublic[];
}) {
  const { t } = useI18n();
  const [error, action, pending] = useActionState(saveProject, "");

  return (
    <form action={action} className="project-form">
      {project ? <input type="hidden" name="projectId" value={project.id} /> : null}
      <Input
        label={t("projects.form.name")}
        name="name"
        required
        defaultValue={project?.name ?? ""}
        maxLength={200}
      />
      <label>
        {t("projects.form.description")}
        <textarea name="description" defaultValue={project?.description ?? ""} rows={3} />
      </label>
      <Input
        label={t("projects.form.deadline")}
        name="deadline"
        type="date"
        defaultValue={
          project?.deadline ? new Date(project.deadline).toISOString().slice(0, 10) : ""
        }
      />
      {!project && candidates.length ? (
        <fieldset>
          <legend>{t("projects.form.participants")}</legend>
          {candidates.map((user) => (
            <label key={user.id} className="participant-option">
              <input type="checkbox" name="memberIds" value={user.id} />
              <UserAvatar name={user.name} image={user.image} size={20} />
              {user.name} — {getRoleLabel(user.role, t)}
            </label>
          ))}
        </fieldset>
      ) : null}
      {error ? <p role="alert">{error}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending
          ? t("common.saving")
          : project
            ? t("common.saveChanges")
            : t("projects.create")}
      </Button>
    </form>
  );
}
