import type { HomeSummary, Project } from "@bolder/shared";
import { HomePerformanceSchema, type HomePerformance } from "@bolder/shared";
import { InvitationsWidget } from "@/components/home/invitations-widget";
import { ProjectPerformance } from "@/components/home/project-performance";

import { auth } from "@/auth";
import {
  DashboardHeader,
  NotesGrid,
  ProjectsWidget,
  QuickLinksCallout,
  TasksWidget,
} from "@/components/home";
import { api, getAuthHeaders } from "@/lib/api";
import { getI18n } from "@/lib/i18n/server";

/**
 * HOME working stub.
 *
 * Demonstrates the full read-only pipeline: session from Auth.js → typed Hono
 * RPC call → render. Home is a READ-ONLY projection (AGENTS.md decision #3):
 * it only composes data, it never writes.
 *
 * TODO: replace the mock fallback with real data once the API is running.
 */
export default async function HomePage() {
  const session = await auth();
  const { t } = await getI18n();
  const me = session?.user;
  const isLeadership = me?.role === "tech_lead" || me?.role === "admin";
  let performance: HomePerformance | null = null;
  if (isLeadership) {
    try {
      const headers = await getAuthHeaders();
      const response = await api.api.home.performance.$get(
        {},
        { headers, init: { cache: "no-store" } },
      );
      if (response.ok) performance = HomePerformanceSchema.parse(await response.json());
    } catch {
      /* The metrics panel shows an explicit unavailable state. */
    }
  }

  const mockProjects: Project[] = [
    {
      id: 1,
      name: "Bolder Intranet",
      description: t("home.mock.intranetDescription"),
      createdBy: null,
      deadline: null,
      createdAt: Date.now(),
    },
    {
      id: 2,
      name: "Website Refresh",
      description: t("home.mock.websiteDescription"),
      createdBy: null,
      deadline: null,
      createdAt: Date.now(),
    },
  ];

  const fallbackSummary: HomeSummary = {
    projectCount: 3,
    taskCount: 7,
    overdueTaskCount: 2,
    recentWiki: [
      {
        id: 1,
        projectId: 1,
        title: t("home.mock.onboarding.title"),
        content: t("home.mock.onboarding.content"),
        authorId: null,
        updatedAt: Date.now(),
      },
      {
        id: 2,
        projectId: 1,
        title: t("home.mock.architecture.title"),
        content: t("home.mock.architecture.content"),
        authorId: null,
        updatedAt: Date.now(),
      },
      {
        id: 3,
        projectId: 2,
        title: t("home.mock.roadmap.title"),
        content: "",
        authorId: null,
        updatedAt: Date.now(),
      },
    ],
    upcomingDeadlines: [],
  };

  let summary = fallbackSummary;
  let isMock = true;

  try {
    const headers = await getAuthHeaders();
    const response = await api.api.home.summary.$get({}, { headers });
    if (response.ok) {
      // TODO: validate against HomeSummarySchema before using — the runtime
      // type from response.json() is `unknown`, and the Hono RPC chain only
      // gives us compile-time guarantees. Schema.parse catches drift.
      summary = (await response.json()) as unknown as HomeSummary;
      isMock = false;
    }
  } catch {
    // Backend not reachable during POC development — keep mock data.
  }

  let projects = mockProjects;
  try {
    const headers = await getAuthHeaders();
    const response = await api.api.projects.$get({}, { headers });
    if (response.ok) {
      // TODO: validate against the projects response schema before using.
      const data = (await response.json()) as unknown as { projects: Project[] };
      projects = data.projects;
    }
  } catch {
    // Backend not reachable — fall back to mock projects.
  }

  return (
    <>
      <section className="dashboard">
        <DashboardHeader userName={me?.name ?? me?.email ?? t("home.guest")} />

        <QuickLinksCallout />

        {isLeadership && <ProjectPerformance data={performance} global={me?.role === "admin"} />}
        {me?.role === "admin" && <InvitationsWidget />}

        <div className="dashboard-zone">
          <div className="dashboard-zone-column">
            <TasksWidget totalCount={summary.taskCount} />
          </div>
          <div className="dashboard-zone-column">
            <ProjectsWidget count={summary.projectCount} projects={projects} />
          </div>
        </div>

        <NotesGrid pages={summary.recentWiki} />

        {isMock ? (
          <p className="dashboard-meta" style={{ marginTop: 48 }}>
            {t("home.showingMockData")}
          </p>
        ) : null}
      </section>
    </>
  );
}
