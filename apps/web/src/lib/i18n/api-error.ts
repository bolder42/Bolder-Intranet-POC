import type { TFunction } from './translate';

const KEY_BY_CODE = {
  UNAUTHORIZED: 'errors.unauthorized',
  FORBIDDEN: 'errors.forbidden',
  NOT_FOUND: 'errors.notFound',
  CONFLICT: 'errors.conflict',
  VALIDATION: 'errors.validation',
  INTERNAL: 'errors.internal',
} as const;

/**
 * Maps the API's stable error code to a translated message. API payloads are
 * not translated by the backend (they are machine-facing), so the UI must not
 * surface their English `message` verbatim.
 *
 * Unknown/missing codes fall back to the caller-supplied generic message.
 */
export function apiErrorMessage(code: string | undefined, t: TFunction, fallback: string): string {
  if (!code) return fallback;
  const key = KEY_BY_CODE[code as keyof typeof KEY_BY_CODE];
  return key ? t(key) : fallback;
}
