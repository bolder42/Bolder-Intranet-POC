'use client';

import type { ReactNode } from 'react';

import { ThemeToggle } from '@/components/shell/theme-toggle';
import { useI18n } from '@/lib/i18n';

// The App shell imports this from its own layout; the Auth shell must do the
// same or the `Button`/`Input` primitives render as unstyled browser defaults.
// Imported before auth.css so the auth-scoped overrides win.
import '@bolder/ui/styles.css';
import './auth.css';

/**
 * AUTH SHELL (one of the three locked UI shells).
 *
 * Full-bleed document layout that mirrors the app dashboard: a centered
 * content column with the brand mark top-left, the auth form below it, and
 * a subtle footer at the bottom.
 *
 * Signed-out visitors have no account locale yet, so the provider falls back
 * to English (see the root layout).
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = useI18n();

  return (
    <div className="auth-shell">
      <div className="auth-theme-toggle">
        <ThemeToggle />
      </div>

      <div className="auth-shell-inner">
        <header className="auth-header">
          <h1 className="auth-title">{t('auth.brand')}</h1>
          <p className="auth-subtitle">{t('auth.subtitle')}</p>
        </header>

        <main>{children}</main>

        <footer className="auth-footer">
          <p>{t('auth.footer', { year: new Date().getFullYear() })}</p>
        </footer>
      </div>
    </div>
  );
}
