import type { Metadata } from "next";
import { redirect } from "next/navigation";

import type { UserProfile } from "@bolder/shared";

import { SettingsForm } from "@/components/settings/settings-form";
import { getProfileAction } from "@/components/settings/settings-actions";
import { auth } from "@/auth";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("settings.title") };
}

/**
 * User settings (profile + preferences). Lives inside the app shell, so the
 * sidebar's workspace card — which links here — is always visible.
 */
export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/login");
  }

  const { t } = await getI18n();

  // Fresh profile from the API; fall back to the session when it is briefly
  // unavailable so the page still renders.
  const profile = await getProfileAction();
  const initial: UserProfile = profile ?? {
    id: Number(session.user.id ?? 0),
    email: session.user.email ?? "",
    name: session.user.name ?? "",
    role: session.user.role ?? "dev",
    image: null,
    locale: session.user.locale ?? "en",
  };

  return (
    <div className="settings-page">
      <header className="settings-header">
        <h1 className="settings-title">{t("settings.title")}</h1>
        <p className="settings-subtitle">{t("settings.subtitle")}</p>
      </header>
      <SettingsForm initial={initial} />
    </div>
  );
}
