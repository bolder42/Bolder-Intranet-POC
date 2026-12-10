"use client";

import Link from "next/link";
import type { HomePerformance } from "@bolder/shared";
import { useI18n } from "@/lib/i18n";

const STATUS_KEYS = {
  not_started: "home.performance.status.notStarted",
  in_progress: "home.performance.status.inProgress",
  at_risk: "home.performance.status.atRisk",
  completed: "home.performance.status.completed",
} as const;

export function ProjectPerformance({
  data,
  global,
}: {
  data: HomePerformance | null;
  global: boolean;
}) {
  const { t, intlLocale } = useI18n();

  return (
    <section className="leadership-panel" aria-labelledby="performance-title">
      <h2 id="performance-title" className="widget-title">
        {t("home.performance.title")}
      </h2>
      <p className="dashboard-meta">
        {global ? t("home.performance.scopeAll") : t("home.performance.scopeMine")} ·{" "}
        {t("home.performance.description")}
      </p>
      {!data ? (
        <p role="alert">{t("home.performance.unavailable")}</p>
      ) : data.projects.length === 0 ? (
        <p>{t("home.performance.empty")}</p>
      ) : (
        <div className="performance-grid">
          {data.projects.map((project) => (
            <article key={project.id} className="performance-card">
              <div className="leadership-heading">
                <h3>
                  <Link href={`/app/projects/${project.id}`}>{project.name}</Link>
                </h3>
                <span className={`performance-status status-${project.status}`}>
                  {t(STATUS_KEYS[project.status])}
                </span>
              </div>
              <p className="dashboard-meta">
                {t("home.performance.deadline", {
                  value:
                    project.deadline === null
                      ? t("common.notSet")
                      : new Date(project.deadline).toLocaleDateString(intlLocale, {
                          timeZone: "UTC",
                        }),
                })}
              </p>
              <label className="performance-progress">
                {t("home.performance.progress", {
                  percent: project.progress,
                  done: project.done,
                  total: project.total,
                })}
                <progress
                  max="100"
                  value={project.progress}
                  aria-label={t("home.performance.completionAria", { name: project.name })}
                />
              </label>
              <div className="performance-counts">
                <span>
                  <strong>{project.doing}</strong> {t("home.performance.doing")}
                </span>
                <span>
                  <strong>{project.overdue}</strong> {t("home.performance.overdue")}
                </span>
                <span>
                  <strong>{project.unassigned}</strong> {t("home.performance.unassigned")}
                </span>
              </div>
              <details>
                <summary>
                  {project.members.length === 1
                    ? t("home.performance.teamWorkloadOne", { count: project.members.length })
                    : t("home.performance.teamWorkloadOther", { count: project.members.length })}
                </summary>
                <div className="leadership-table-scroll">
                  <table className="leadership-table">
                    <caption className="sr-only">
                      {t("home.performance.teamWorkloadAria", { name: project.name })}
                    </caption>
                    <thead>
                      <tr>
                        <th>{t("home.performance.participant")}</th>
                        <th>{t("home.performance.assigned")}</th>
                        <th>{t("home.performance.done")}</th>
                        <th>{t("home.performance.overdueHeader")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {project.members.map((member) => (
                        <tr key={member.id}>
                          <td>{member.name}</td>
                          <td>{member.assigned}</td>
                          <td>{member.done}</td>
                          <td>{member.overdue}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
