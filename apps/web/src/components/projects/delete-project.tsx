"use client";

import { useActionState, useState } from "react";
import { Button } from "@bolder/ui";
import { deleteProjectAction } from "@/app/app/projects/actions";
import { useI18n } from "@/lib/i18n";

export function DeleteProject({
  projectId,
  projectName,
}: {
  projectId: number;
  projectName: string;
}) {
  const { t } = useI18n();
  const [confirming, setConfirming] = useState(false);
  const [error, action, pending] = useActionState(deleteProjectAction, "");
  return (
    <section aria-label={t("projects.delete")} style={{ marginTop: "2rem" }}>
      {!confirming ? (
        <Button type="button" onClick={() => setConfirming(true)}>
          {t("projects.delete")}
        </Button>
      ) : (
        <form action={action}>
          <input type="hidden" name="projectId" value={projectId} />
          <p>{t("projects.deleteQuestion", { name: projectName })}</p>
          <Button type="submit" disabled={pending}>
            {pending ? t("common.deleting") : t("projects.confirmDeletion")}
          </Button>{" "}
          <Button type="button" disabled={pending} onClick={() => setConfirming(false)}>
            {t("common.cancel")}
          </Button>
          {error ? <p role="alert">{error}</p> : null}
        </form>
      )}
    </section>
  );
}
