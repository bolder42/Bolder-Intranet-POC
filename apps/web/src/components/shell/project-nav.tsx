"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const TABS = [
  { segment: "", labelKey: "projects.overview" },
  { segment: "/tasks", labelKey: "shell.tasks" },
  { segment: "/wiki", labelKey: "shell.wiki" },
  { segment: "/schedule", labelKey: "shell.schedule" },
] as const;

export interface ProjectNavProps {
  projectId: string;
}

/**
 * Project-shell tab navigation. Highlights the tab matching the current path.
 */
export function ProjectNav({ projectId }: ProjectNavProps) {
  const pathname = usePathname() ?? "";
  const { t } = useI18n();

  return (
    <nav className="project-nav" aria-label={t("shell.projectSections")}>
      {TABS.map((tab) => {
        const href = `/app/projects/${projectId}${tab.segment}`;
        const isActive =
          tab.segment === ""
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link
            key={tab.segment}
            href={href}
            className={cn("project-tab", isActive && "project-tab-active")}
            aria-current={isActive ? "page" : undefined}
          >
            {t(tab.labelKey)}
          </Link>
        );
      })}
    </nav>
  );
}
