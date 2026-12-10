import Link from "next/link";

import { getI18n } from "@/lib/i18n/server";
import { api, getAuthHeaders } from "@/lib/api";

export interface ProjectHeaderProps {
  projectId: string;
}

/**
 * Project-shell header. Shows the project name and a link back to the list.
 * Fetches through the typed Hono RPC client (never the DB — locked decision #6).
 */
export async function ProjectHeader({ projectId }: ProjectHeaderProps) {
  const { t } = await getI18n();
  let name = t("shell.projectFallback", { id: projectId });

  try {
    const headers = await getAuthHeaders();
    const response = await api.api.projects[":projectId"].$get(
      { param: { projectId } },
      { headers },
    );
    if (response.ok) {
      const data = (await response.json()) as unknown as {
        project: { name: string } | null;
      } | null;
      if (data?.project?.name) name = data.project.name;
    }
  } catch {
    // Backend not reachable (POC dev): fall back to the id-based name.
  }

  return (
    <header className="project-header">
      <Link href="/app/projects" className="project-back">
        &larr; {t("shell.backToProjects")}
      </Link>
      <h1 className="project-title">{name}</h1>
    </header>
  );
}
