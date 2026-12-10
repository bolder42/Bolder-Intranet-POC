'use client';

import { ThemeToggle as ThemeTogglePrimitive } from '@bolder/ui';

import { useTheme } from '@/components/theme-provider';
import { useI18n } from '@/lib/i18n';

/**
 * Connected theme toggle mounted in the app header.
 *
 * Uses the web-specific ThemeContext and renders the generic UI primitive.
 * Before hydration completes we render a generic label to avoid mismatching
 * the server-rendered light default; the button stays keyboard accessible.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme, mounted } = useTheme();
  const { t } = useI18n();

  const label = !mounted
    ? t('shell.toggleTheme')
    : resolvedTheme === 'dark'
      ? t('shell.switchToLight')
      : t('shell.switchToDark');

  return (
    <ThemeTogglePrimitive
      theme={mounted ? resolvedTheme : 'light'}
      onToggle={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      aria-label={label}
    />
  );
}
