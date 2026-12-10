'use client';

import { useState } from 'react';

import type { Project } from '@bolder/shared';

import { PlusIcon } from '@/components/shell/icons';
import { useI18n } from '@/lib/i18n';

const TABS = [
  { id: 'active', labelKey: 'home.tab.active' },
  { id: 'archived', labelKey: 'home.tab.archived' },
  { id: 'all', labelKey: 'home.tab.all' },
] as const;
type Tab = (typeof TABS)[number]['id'];

const PLACEHOLDER_PROJECTS: Pick<Project, 'id' | 'name'>[] = [
  { id: 1, name: 'Bolder Intranet' },
  { id: 2, name: 'Website Refresh' },
];

export interface ProjectsWidgetProps {
  count: number;
  projects?: Pick<Project, 'id' | 'name'>[];
}

/**
 * Projects dashboard widget with filter chips and a project list.
 *
 * Project status is intentionally not displayed yet — the home summary does
 * not expose it, and faking status from IDs would mislead reviewers. Rows are
 * plain links to the project shell.
 *
 * Filter chips update visual state but do not yet filter rows — until the
 * projects API exposes per-project status the chips are decorative. Rendered
 * as a plain button group (aria-pressed) rather than role="tablist".
 */
export function ProjectsWidget({ count, projects }: ProjectsWidgetProps) {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<Tab>('active');
  const rows = projects ?? PLACEHOLDER_PROJECTS;
  const activeLabel = t(TABS.find((tab) => tab.id === activeTab)?.labelKey ?? 'home.tab.active');

  return (
    <section aria-labelledby="projects-title">
      <h2 id="projects-title" className="widget-title">
        {t('home.projects')}
      </h2>
      <div className="widget-tabs" role="group" aria-label={t('home.projectFilters')}>
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active}
              className={['widget-tab', active ? 'active' : ''].join(' ')}
              onClick={() => setActiveTab(tab.id)}
            >
              {t(tab.labelKey)}
            </button>
          );
        })}
      </div>
      <div className="widget-list" aria-label={`${t('home.projects')} ${activeLabel}`}>
        {rows.map((project) => (
          <a
            key={project.id}
            href={`/app/projects/${project.id}`}
            className="widget-list-row"
          >
            <span>{project.name}</span>
          </a>
        ))}
        {/* Placeholder add affordance — wired up once the Projects module exposes creation. */}
        <button
          type="button"
          className="widget-add-row"
          disabled
          aria-label={t('home.createProjectPlaceholder')}
        >
          <PlusIcon width={16} height={16} />
          <span>{t('home.newProject')}</span>
        </button>
      </div>
      <p className="dashboard-meta" style={{ marginTop: 8 }}>
        {count === 1
          ? t('home.projectTotalOne', { count })
          : t('home.projectTotalOther', { count })}
      </p>
    </section>
  );
}
