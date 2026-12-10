'use client';

import { useI18n } from '@/lib/i18n';

export interface DashboardHeaderProps {
  userName?: string | null;
}

export function DashboardHeader({ userName }: DashboardHeaderProps) {
  const { t } = useI18n();

  return (
    <div className="dashboard-header-title">
      <h1 className="dashboard-title">{t('home.title')}</h1>
      <p className="dashboard-meta">
        {t('home.welcome', { name: userName ?? t('home.guest') })}
      </p>
    </div>
  );
}
