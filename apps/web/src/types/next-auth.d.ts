import type { Locale, Role } from '@bolder/shared';
import type { DefaultSession } from 'next-auth';

/**
 * Auth.js type augmentation.
 *
 * The session carries the user's global `Role` (MODULES.md → Roles), the
 * backend's own HS256 JWT (`apiToken`), which the frontend forwards to the
 * Hono API in the `Authorization` header, and the account's interface
 * `locale` (persisted in `users.locale`).
 */
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: Role;
      apiToken: string;
      locale: Locale;
    } & DefaultSession['user'];
  }

  interface User {
    role: Role;
    apiToken: string;
    locale: Locale;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: Role;
    apiToken: string;
    locale: Locale;
  }
}
