import type { Role } from '@bolder/shared';

import type { TFunction } from '@/lib/i18n/translate';

/**
 * Join class names, skipping falsy values.
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

const ROLE_LABELS: Record<Role, string> = {
  dev: 'Dev',
  tech_lead: 'Tech Lead',
  admin: 'Admin',
};

const ROLE_KEYS = {
  dev: 'roles.dev',
  tech_lead: 'roles.techLead',
  admin: 'roles.admin',
} as const;

/**
 * Human-readable label for a user role (see MODULES.md → Roles:
 * Dev, Tech Lead, Admin). Unknown values are returned as-is so the UI never
 * shows an empty badge.
 *
 * Pass a translator from `useI18n()` / `getI18n()` to localize the label;
 * without one it defaults to English (keeps pure helpers/test call sites
 * unchanged).
 */
export function getRoleLabel(role?: Role | string | null, t?: TFunction): string {
  if (!role) return t ? t('roles.member') : 'Member';
  const key = ROLE_KEYS[role.toLowerCase() as Role];
  if (key && t) return t(key);
  return ROLE_LABELS[role.toLowerCase() as Role] ?? role;
}