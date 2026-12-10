'use client';

import Link from 'next/link';

import type { WikiPage } from '@bolder/shared';

import { FileTextIcon, PlusIcon } from '@/components/shell/icons';
import { useI18n } from '@/lib/i18n';

export interface NotesGridProps {
  pages: WikiPage[];
}

function excerpt(content: string): string {
  const text = content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.length > 120 ? `${text.slice(0, 120)}…` : text;
}

/**
 * Recent activity / notes card grid.
 *
 * Renders wiki pages from the home summary plus an empty "add" affordance.
 */
export function NotesGrid({ pages }: NotesGridProps) {
  const { t } = useI18n();

  return (
    <section className="notes-section" aria-labelledby="recent-title">
      <h2 id="recent-title" className="widget-title">
        {t('home.recentActivity')}
      </h2>
      <div className="notes-grid">
        {pages.map((page) => (
          <Link
            key={page.id}
            href={`/app/projects/${page.projectId}/wiki`}
            className="note-card"
          >
            <div className="note-card-header">
              <span aria-hidden="true">
                <FileTextIcon width={16} height={16} />
              </span>
              <span className="note-card-title">{page.title}</span>
            </div>
            {page.content ? (
              <p className="note-card-excerpt">{excerpt(page.content)}</p>
            ) : null}
          </Link>
        ))}
        <Link
          href="/app/projects"
          className="note-card-add"
          aria-label={t('home.createNewPage')}
        >
          <PlusIcon width={24} height={24} />
        </Link>
      </div>
    </section>
  );
}
