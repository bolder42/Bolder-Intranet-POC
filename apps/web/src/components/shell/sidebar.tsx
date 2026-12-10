"use client";

import Link from "next/link";

import { signOutAction } from "@/app/actions";
import { useI18n } from "@/lib/i18n";
import { getRoleLabel } from "@/lib/utils";

import { ClockIcon, DashboardGridIcon, FileTextIcon, FolderIcon } from "./icons";
import { SidebarSection, SidebarSectionAction } from "./sidebar-section";

export interface SidebarUser {
  name?: string | null;
  email?: string | null;
  role?: string | null;
  image?: string | null;
}

export interface SidebarProps {
  user: SidebarUser;
}

function WorkspaceCard({ user }: { user: SidebarUser }) {
  const { t } = useI18n();
  const displayName = user.name ?? user.email ?? t("shell.workspace");
  const initial = displayName.charAt(0).toUpperCase();
  const photo = user.image && /^https?:\/\//.test(user.image) ? user.image : null;

  return (
    <Link href="/app/settings" className="workspace-card" aria-label={t("shell.openSettings")}>
      {photo ? (
        <img className="workspace-avatar workspace-avatar-img" src={photo} alt="" />
      ) : (
        <div className="workspace-avatar">{initial}</div>
      )}
      <div className="workspace-meta">
        <span className="workspace-name">{displayName}</span>
        <span className="workspace-role">{getRoleLabel(user.role, t)}</span>
      </div>
    </Link>
  );
}

function SidebarRow({
  href,
  icon,
  label,
  active = false,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
}) {
  return (
    <Link href={href} className="sidebar-row" aria-current={active ? "page" : undefined}>
      <span className="sidebar-row-icon">{icon}</span>
      <span className="sidebar-row-label">{label}</span>
    </Link>
  );
}

/**
 * App-shell sidebar.
 *
 * The layout follows Anytype's rail design: a workspace card, grouped
 * sections, and a sticky footer. Placeholder rows are clearly marked;
 * they represent concepts that already exist in the POC (Tasks, Wiki,
 * Schedule) without inventing new backend features.
 */
export function Sidebar({ user }: SidebarProps) {
  const { t } = useI18n();

  return (
    <aside className="sidebar" aria-label={t("shell.appNavigation")}>
      <WorkspaceCard user={user} />

      <SidebarRow
        href="/app"
        icon={<DashboardGridIcon />}
        label={t("shell.dashboard")}
        active
      />

      <SidebarSection
        title={t("shell.projects")}
        defaultExpanded
        actions={<SidebarSectionAction label={t("shell.projectOptions")} />}
      >
        {/* Placeholder project rows — the POC has a Projects module, but the
            sidebar does not fetch it to keep the component synchronous. */}
        <SidebarRow
          href="/app/projects"
          icon={<FolderIcon />}
          label={t("shell.allProjects")}
        />
        <SidebarRow
          href="/app/projects/1/tasks"
          icon={<FileTextIcon />}
          label={t("shell.bolderIntranet")}
        />
        <SidebarRow
          href="/app/projects/2/tasks"
          icon={<FileTextIcon />}
          label={t("shell.websiteRefresh")}
        />
      </SidebarSection>

      <SidebarSection
        title={t("shell.recent")}
        defaultExpanded
        actions={<SidebarSectionAction label={t("shell.recentOptions")} />}
      >
        {/* Placeholder recent rows mirroring existing project shells. */}
        <SidebarRow href="/app/projects/1/tasks" icon={<ClockIcon />} label={t("shell.tasks")} />
        <SidebarRow href="/app/projects/1/wiki" icon={<ClockIcon />} label={t("shell.wiki")} />
        <SidebarRow
          href="/app/projects/1/schedule"
          icon={<ClockIcon />}
          label={t("shell.schedule")}
        />
      </SidebarSection>

      <div className="sidebar-user">
        <form action={signOutAction} className="sidebar-user-row">
          <button type="submit" className="sidebar-signout">
            {t("shell.signOut")}
          </button>
        </form>
      </div>
    </aside>
  );
}
