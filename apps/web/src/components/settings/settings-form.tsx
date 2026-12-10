"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Locale, UserProfile } from "@bolder/shared";
import { Button, Input } from "@bolder/ui";

import { LOCALE_LABELS, useI18n } from "@/lib/i18n";

import { updateProfileAction } from "./settings-actions";

/** Only plain http(s) links are accepted as a profile photo. */
const IMAGE_URL_RE = /^https?:\/\//;

function monogramOf(name: string): string {
  return name.trim().charAt(0).toUpperCase() || "?";
}

export interface SettingsFormProps {
  initial: UserProfile;
}

/**
 * Profile settings: display name, photo URL (no file upload — the owner
 * pastes a public image link), and the language switch.
 *
 * Language is persisted only when the user submits the form: selecting a
 * language updates local state, and "Save changes" sends it to the API and
 * refreshes the session + server components so the whole app re-renders in
 * the new language.
 */
export function SettingsForm({ initial }: SettingsFormProps) {
  const router = useRouter();
  const { t } = useI18n();
  const [name, setName] = useState(initial.name);
  const [image, setImage] = useState(initial.image ?? "");
  const [locale, setLocale] = useState<Locale>(initial.locale);
  const [imageBroken, setImageBroken] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const imageTrimmed = image.trim();
  const imageLooksValid = imageTrimmed === "" || IMAGE_URL_RE.test(imageTrimmed);
  const showPreview = imageLooksValid && imageTrimmed !== "" && !imageBroken;

  function markDirty(): void {
    setSaved(false);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const trimmedName = name.trim();
    if (trimmedName === "") {
      setError(t("settings.name.empty"));
      return;
    }
    if (!imageLooksValid) {
      setError(t("settings.photo.invalid"));
      return;
    }

    setError(null);
    setSaved(false);
    setPending(true);
    try {
      const updated = await updateProfileAction({
        name: trimmedName,
        image: imageTrimmed,
        locale,
      });
      setName(updated.name);
      setImage(updated.image ?? "");
      setLocale(updated.locale);
      setImageBroken(false);
      setSaved(true);
      // Re-render the root layout/provider so the language change applies
      // everywhere without a reload.
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("settings.errors.save"));
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="settings-card" onSubmit={handleSubmit}>
      <section className="settings-section">
        <div className="settings-section-head">
          <h2 className="settings-section-title">{t("settings.photo.title")}</h2>
          <p className="settings-section-hint">{t("settings.photo.hint")}</p>
        </div>
        <div className="settings-photo-row">
          {showPreview ? (
            <img
              className="settings-avatar-preview"
              src={imageTrimmed}
              alt={t("settings.photo.alt")}
              onError={() => setImageBroken(true)}
            />
          ) : (
            <div className="settings-avatar-preview settings-avatar-fallback" aria-hidden="true">
              {monogramOf(name)}
            </div>
          )}
          <div className="settings-photo-fields">
            <Input
              label={t("settings.photo.url")}
              name="image"
              type="url"
              inputMode="url"
              placeholder={t("settings.photo.placeholder")}
              value={image}
              error={
                imageTrimmed !== "" && !imageLooksValid
                  ? t("settings.photo.invalid")
                  : undefined
              }
              onChange={(event) => {
                setImage(event.target.value);
                setImageBroken(false);
                markDirty();
              }}
            />
            {imageTrimmed !== "" ? (
              <button
                type="button"
                className="settings-link-button"
                onClick={() => {
                  setImage("");
                  setImageBroken(false);
                  markDirty();
                }}
              >
                {t("settings.photo.remove")}
              </button>
            ) : null}
          </div>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-head">
          <h2 className="settings-section-title">{t("settings.name.title")}</h2>
          <p className="settings-section-hint">{t("settings.name.hint")}</p>
        </div>
        <Input
          label={t("settings.name.label")}
          name="name"
          maxLength={80}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            markDirty();
          }}
        />
      </section>

      <section className="settings-section">
        <div className="settings-section-head">
          <h2 className="settings-section-title">{t("settings.language.title")}</h2>
          <p className="settings-section-hint">{t("settings.language.hint")}</p>
        </div>
        <div className="settings-language" role="group" aria-label={t("settings.language.group")}>
          {(["en", "pt"] as const).map((option) => (
            <button
              key={option}
              type="button"
              className={`settings-lang-btn${locale === option ? " settings-lang-btn-active" : ""}`}
              aria-pressed={locale === option}
              onClick={() => {
                setLocale(option);
                markDirty();
              }}
            >
              {LOCALE_LABELS[option]}
            </button>
          ))}
        </div>
      </section>

      <div className="settings-actions">
        <Button type="submit" disabled={pending}>
          {pending ? t("common.saving") : t("common.saveChanges")}
        </Button>
        <Button type="button" variant="secondary" onClick={() => router.push("/app")}>
          {t("common.back")}
        </Button>
        {saved ? (
          <span className="settings-saved" role="status">
            {t("settings.saved")}
          </span>
        ) : null}
        {error ? (
          <span className="settings-error" role="alert">
            {error}
          </span>
        ) : null}
      </div>
    </form>
  );
}
