'use client';

import type { Locale } from '@bolder/shared';
import type { Session } from 'next-auth';
import { SessionProvider } from 'next-auth/react';
import type { ReactNode } from 'react';

import { I18nProvider } from '@/lib/i18n/provider';

import { ThemeProvider } from './theme-provider';

export interface ProvidersProps {
  children: ReactNode;
  /** Account language read from the session by the root layout. */
  locale: Locale;
  /** Server-provided session; when omitted, SessionProvider fetches it. */
  session?: Session | null | undefined;
}

/**
 * Client-side context providers for the app.
 * - I18nProvider translates every client component for the account language.
 * - Auth.js SessionProvider (used by useSession / signIn in client components).
 * - ThemeProvider handles light/dark/system mode and persistence.
 */
export function Providers({ children, locale, session }: ProvidersProps) {
  const sessionProvider =
    session === undefined ? (
      <SessionProvider>{children}</SessionProvider>
    ) : (
      <SessionProvider session={session}>{children}</SessionProvider>
    );

  return (
    <I18nProvider locale={locale}>
      <ThemeProvider>{sessionProvider}</ThemeProvider>
    </I18nProvider>
  );
}
