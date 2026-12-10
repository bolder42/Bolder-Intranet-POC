"use client";

import { Button, Input } from "@bolder/ui";
import { signIn } from "next-auth/react";
import { useState } from "react";
import type { FormEvent } from "react";

import { useI18n } from "@/lib/i18n";

export function LoginForm() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldError(undefined);
    setIsSubmitting(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
      redirectTo: "/app",
    });

    setIsSubmitting(false);

    if (!result || result.error) {
      const message = t("auth.signIn.invalid");
      setFormError(message);
      setFieldError(message);
      return;
    }

    window.location.assign(result.url ?? "/app");
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} aria-label={t("auth.signIn.title")}>
      <div className="auth-form-heading">
        <h2 className="auth-section-title">{t("auth.signIn.title")}</h2>
        <p className="auth-section-subtitle">{t("auth.signIn.subtitle")}</p>
      </div>

      {formError ? (
        <div className="auth-form-alert" role="alert">
          {formError}
        </div>
      ) : null}

      <Input
        label={t("auth.email")}
        name="email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />

      <Input
        label={t("auth.password")}
        name="password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={fieldError}
        required
      />

      <Button type="submit" className="auth-submit" disabled={isSubmitting}>
        {isSubmitting ? t("auth.signIn.submitting") : t("auth.signIn.submit")}
      </Button>

      <p className="auth-alt">
        {t("auth.signIn.noAccount")} <a href="/auth/register">{t("auth.signIn.createOne")}</a>
      </p>
    </form>
  );
}
