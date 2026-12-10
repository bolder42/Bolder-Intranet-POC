import { ProjectDetailSchema } from "@bolder/shared";
import Link from "next/link";
import { auth } from "@/auth";
import { Card, CardBody, CardHeader } from "@/components/ui";
import { ProjectForm } from "@/components/projects/project-form";
import { Participants } from "@/components/projects/participants";
import { DeleteProject } from "@/components/projects/delete-project";
import { api, getAuthHeaders } from "@/lib/api";
import { getI18n } from "@/lib/i18n/server";

export interface ProjectPageProps {
  params: Promise<{ projectId: string }>;
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { projectId } = await params;
  const session = await auth();
  const { t, intlLocale } = await getI18n();

  try {
    const headers = await getAuthHeaders();
    const response = await api.api.projects[":projectId"].$get(
      { param: { projectId } },
      { headers },
    );
    if (!response.ok) return <p role="alert">{t("projects.unavailableShort")}</p>;
    const { project, members } = ProjectDetailSchema.parse(await response.json());
    const participantCount =
      members.length === 1
        ? t("projects.participantsOne", { count: members.length })
        : t("projects.participantsOther", { count: members.length });

    const moduleLinks = [
      {
        path: "tasks",
        title: t("projects.modules.tasks.title"),
        description: t("projects.modules.tasks.description"),
      },
      {
        path: "wiki",
        title: t("projects.modules.wiki.title"),
        description: t("projects.modules.wiki.description"),
      },
      {
        path: "schedule",
        title: t("projects.modules.schedule.title"),
        description: t("projects.modules.schedule.description"),
      },
    ];

    return (
      <section>
        <Card>
          <CardHeader>{t("projects.overview")}</CardHeader>
          <CardBody>
            <p>{project.description || t("projects.noDescription")}</p>
            <div className="project-overview-stats">
              <p>
                {t("projects.finalDeadline")}
                <br />
                <strong>
                  {project.deadline === null
                    ? t("projects.notSet")
                    : new Date(project.deadline).toLocaleDateString(intlLocale, {
                        timeZone: "UTC",
                      })}
                </strong>
              </p>
              <p>
                {t("projects.created")}
                <br />
                <strong>
                  {new Date(project.createdAt).toLocaleDateString(intlLocale, {
                    timeZone: "UTC",
                  })}
                </strong>
              </p>
              <p>
                {t("projects.team")}
                <br />
                <strong>{participantCount}</strong>
              </p>
            </div>
            <Participants members={members} />
          </CardBody>
        </Card>
        <div className="project-module-links">
          {moduleLinks.map((module) => (
            <Link key={module.path} href={`/app/projects/${projectId}/${module.path}`}>
              <strong>{module.title}</strong>
              <p>{module.description}</p>
            </Link>
          ))}
        </div>
        {session?.user.role === "tech_lead" || session?.user.role === "admin" ? (
          <>
            <details>
              <summary>{t("projects.edit")}</summary>
              <ProjectForm project={project} />
            </details>
            <DeleteProject projectId={project.id} projectName={project.name} />
          </>
        ) : null}
      </section>
    );
  } catch {
    return <p role="alert">{t("projects.retry")}</p>;
  }
}
