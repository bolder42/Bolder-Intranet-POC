import { ProjectListSchema, ProjectCandidatesSchema } from "@bolder/shared";
import Link from "next/link";
import { auth } from "@/auth";
import { Card, CardBody, CardHeader } from "@/components/ui";
import { ProjectForm } from "@/components/projects/project-form";
import { Participants } from "@/components/projects/participants";
import { api, getAuthHeaders } from "@/lib/api";
import { getI18n } from "@/lib/i18n/server";

export default async function ProjectsPage() {
  const session = await auth();
  const { t, intlLocale } = await getI18n();
  const canWrite = session?.user.role === "tech_lead" || session?.user.role === "admin";
  try {
    const headers = await getAuthHeaders();
    const response = await api.api.projects.$get({}, { headers });
    if (!response.ok) return <p role="alert">{t("projects.unavailable")}</p>;
    const { projects } = ProjectListSchema.parse(await response.json());
    const candidatesResponse = canWrite
      ? await api.api.projects.candidates.$get({}, { headers })
      : null;
    const candidates = candidatesResponse?.ok
      ? ProjectCandidatesSchema.parse(await candidatesResponse.json()).users
      : [];
    return (
      <section>
        <h1>{t("projects.title")}</h1>
        <p className="stat-label">{t("projects.subtitle")}</p>
        {canWrite ? (
          <details className="project-create">
            <summary>{t("projects.create")}</summary>
            <ProjectForm candidates={candidates} />
          </details>
        ) : null}
        {!projects.length ? <p>{t("projects.empty")}</p> : null}
        <div className="project-list">
          {projects.map((project) => (
            <Card key={project.id}>
              <CardHeader>
                <Link href={`/app/projects/${project.id}`}>{project.name}</Link>
              </CardHeader>
              <CardBody>
                <p>{project.description || t("projects.noDescription")}</p>
                <p>
                  {t("projects.finalDeadlineColon")}{" "}
                  {project.deadline === null
                    ? t("projects.notSet")
                    : new Date(project.deadline).toLocaleDateString(intlLocale, {
                        timeZone: "UTC",
                      })}
                </p>
                <Participants members={project.members} />
              </CardBody>
            </Card>
          ))}
        </div>
      </section>
    );
  } catch {
    return <p role="alert">{t("projects.connection")}</p>;
  }
}
