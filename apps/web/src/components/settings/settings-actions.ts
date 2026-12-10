"use server";

import { revalidatePath } from "next/cache";
import type { UpdateMeInput, UserProfile } from "@bolder/shared";

import { auth, unstable_update } from "@/auth";
import { api, getAuthHeaders } from "@/lib/api";
import { apiErrorMessage } from "@/lib/i18n/api-error";
import { createTranslator } from "@/lib/i18n/translate";

/**
 * Server actions for the settings page.
 *
 * Same boundary rule as the Tasks board: the client never calls the API
 * directly — the Bearer JWT lives in the encrypted Auth.js session cookie,
 * readable only on the server (see `getAuthHeaders` in `@/lib/api`).
 */

async function translator() {
  const session = await auth();
  return createTranslator(session?.user.locale ?? "en");
}

/** Current user's profile, or null when it cannot be loaded (caller falls back to the session). */
export async function getProfileAction(): Promise<UserProfile | null> {
  try {
    const headers = await getAuthHeaders();
    // Two-argument form is mandatory for param-less routes: a single
    // `{ headers }` argument is treated as route args and the headers are
    // silently dropped (the request then arrives 401 and the caller falls
    // back to a photo-less session profile).
    const response = await api.api.users.me.$get({}, { headers });
    if (!response.ok) return null;
    const data = (await response.json()) as { user: UserProfile };
    return data.user;
  } catch {
    return null;
  }
}

/** Persists display name / photo URL / language. Throws with a readable message on failure. */
export async function updateProfileAction(payload: UpdateMeInput): Promise<UserProfile> {
  const t = await translator();
  const headers = await getAuthHeaders();
  const response = await api.api.users.me.$patch({ json: payload }, { headers });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as
      | { error?: { code?: string; message?: string } }
      | null;
    throw new Error(
      apiErrorMessage(body?.error?.code, t, t("settings.errors.save")),
    );
  }
  const data = (await response.json()) as { user: UserProfile };

  // Keep the Auth.js JWT in sync with `users.locale` (the DB remains the
  // source of truth and is authoritative again on the next sign-in). This is
  // what lets the root layout render the new language immediately.
  try {
    await unstable_update({ user: { locale: data.user.locale } });
  } catch {
    // The profile was persisted; a stale session locale only means the
    // language applies after the next sign-in. Do not fail the save.
  }

  // Refresh this page's data and the root layout so the sidebar shows the
  // new name/photo and the whole app renders in the new language.
  revalidatePath("/app/settings");
  revalidatePath("/", "layout");
  return data.user;
}
