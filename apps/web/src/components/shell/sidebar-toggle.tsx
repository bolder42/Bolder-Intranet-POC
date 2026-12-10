'use client';

import { useI18n } from '@/lib/i18n';

import { PanelLeftIcon } from './icons';

export interface SidebarToggleProps {
  collapsed: boolean;
  onToggle: () => void;
}

/**
 * Button that toggles the app-shell sidebar open or closed.
 *
 * Rendered inside the top bar so it stays visible whether the sidebar
 * is expanded or hidden (the previous version lived inside .sidebar-wrapper
 * and disappeared with the sidebar on collapse, leaving no way to reopen).
 */
export function SidebarToggle({ collapsed, onToggle }: SidebarToggleProps) {
  const { t } = useI18n();

  return (
    <button
      type="button"
      className="sidebar-toggle"
      aria-label={collapsed ? t('shell.expandSidebar') : t('shell.collapseSidebar')}
      aria-expanded={!collapsed}
      onClick={onToggle}
    >
      <PanelLeftIcon aria-hidden="true" />
    </button>
  );
}
