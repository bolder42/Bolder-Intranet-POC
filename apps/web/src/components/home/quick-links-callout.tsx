'use client';

import Link from 'next/link';

import { ChevronRightIcon, MoreHorizontalIcon, StarIcon } from '@/components/shell/icons';
import { useI18n } from '@/lib/i18n';

export function QuickLinksCallout() {
  const { t } = useI18n();

  return (
    <section className="quick-links" aria-labelledby="quick-links-title">
      <div className="quick-links-header">
        <ChevronRightIcon />
        <StarIcon width={14} height={14} />
        <span id="quick-links-title">{t('home.quickLinks')}</span>
        <span className="quick-links-actions">
          {/* Placeholder — opens a quick-links options menu when implemented. */}
          <button
            type="button"
            className="icon-button"
            aria-label={t('home.quickLinksOptions')}
            disabled
          >
            <MoreHorizontalIcon />
          </button>
        </span>
      </div>
      <ul className="quick-links-list">
        <li>
          <Link href="/app/projects">
            <span aria-hidden="true">→</span> {t('home.viewProjects')}
          </Link>
        </li>
        <li>
          <Link href="/app/projects">
            <span aria-hidden="true">→</span> {t('home.openRecentTasks')}
          </Link>
        </li>
      </ul>
    </section>
  );
}
