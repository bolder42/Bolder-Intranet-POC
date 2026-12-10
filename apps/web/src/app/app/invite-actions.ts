"use server";

import { CreateInviteSchema, InviteListSchema, InviteSchema, type Invite } from "@bolder/shared";
import { auth } from "@/auth";
import { api, getAuthHeaders } from "@/lib/api";
import { createTranslator } from "@/lib/i18n/translate";

type InviteResult = { invites?: Invite[]; invite?: Invite; error?: string };

/** Writes belong to Invitations, independently of the read-only Home projection. */
export async function manageInvites(
  operation: "list" | "create" | "revoke",
  input?: { role?: string; expiresInDays?: number; id?: number },
): Promise<InviteResult> {
  const session = await auth();
  const t = createTranslator(session?.user.locale ?? "en");
  if (session?.user?.role !== "admin") return { error: t("invites.errors.adminOnly") };
  try {
    const headers = await getAuthHeaders();
    if (operation === "list") {
      const response = await api.api.invites.$get({}, { headers, init: { cache: "no-store" } });
      if (!response.ok) return { error: t("invites.errors.load") };
      return InviteListSchema.parse(await response.json());
    }
    if (operation === "create") {
      const parsed = CreateInviteSchema.safeParse(input);
      if (!parsed.success) return { error: t("invites.errors.invalid") };
      const response = await api.api.invites.$post({ json: parsed.data }, { headers });
      if (!response.ok) return { error: t("invites.errors.create") };
      const result = await response.json();
      return { invite: InviteSchema.parse(result.invite) };
    }
    if (operation !== "revoke" || !Number.isSafeInteger(input?.id) || (input?.id ?? 0) <= 0)
      return { error: t("invites.errors.invalidInvite") };
    const response = await api.api.invites[":id"].revoke.$post(
      { param: { id: String(input?.id) } },
      { headers },
    );
    if (!response.ok) return { error: t("invites.errors.revoke") };
    const result = await response.json();
    return { invite: InviteSchema.parse(result.invite) };
  } catch {
    return { error: t("invites.errors.api") };
  }
}
