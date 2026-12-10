"use client";

import { Button, Input } from "@bolder/ui";
import { signIn } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import { useI18n } from "@/lib/i18n";
import { apiErrorMessage } from "@/lib/i18n/api-error";
import type { TFunction } from "@/lib/i18n/translate";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

type InviteReason = "not_found" | "used" | "revoked" | "expired";
type InviteState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "valid"; role: string }
  | { status: "invalid"; reason: InviteReason };

const REASON_KEYS = {
  not_found: "auth.register.reason.not_found",
  used: "auth.register.reason.used",
  revoked: "auth.register.reason.revoked",
  expired: "auth.register.reason.expired",
} as const;

function humanizeRole(role: string): string {
  return role
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function roleLabel(role: string, t: TFunction): string {
  if (role === "dev") return t("roles.dev");
  if (role === "tech_lead") return t("roles.techLead");
  if (role === "admin") return t("roles.admin");
  return humanizeRole(role);
}

export function RegisterForm() {
  const { t } = useI18n();
  const [inviteCode, setInviteCode] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [inviteError, setInviteError] = useState<string | undefined>(undefined);
  const [inviteState, setInviteState] = useState<InviteState>({ status: "idle" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const code = inviteCode.trim();

    if (!code) {
      setInviteState({ status: "idle" });
      setInviteError(undefined);
      return;
    }

    setInviteState({ status: "checking" });
    setInviteError(undefined);

    const timeoutId = setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const response = await fetch(`${API_URL}/api/invites/validate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
          signal: controller.signal,
        });

        const data = (await response.json()) as
          | { valid: true; role: string }
          | { valid: false; reason: InviteReason };

        if (!response.ok || !data.valid) {
          const reason = "reason" in data ? data.reason : "not_found";
          setInviteState({ status: "invalid", reason });
          setInviteError(t(REASON_KEYS[reason]));
          return;
        }

        setInviteState({ status: "valid", role: data.role });
        setInviteError(undefined);
      } catch (error) {
        // Network or abort: keep the form submittable so the server stays the authority.
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setInviteState({ status: "idle" });
        setInviteError(undefined);
      }
    }, 400);

    return () => {
      clearTimeout(timeoutId);
      abortRef.current?.abort();
    };
  }, [inviteCode, t]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          inviteCode: inviteCode.trim(),
        }),
      });

      if (!response.ok) {
        const fallback = t("auth.register.error.create");
        let message = fallback;
        try {
          const data = (await response.json()) as {
            error?: { code?: string; message?: string };
          };
          message = apiErrorMessage(data.error?.code, t, fallback);
        } catch {
          // Fall back to the default message if the body is not JSON.
        }
        setFormError(message);
        setIsSubmitting(false);
        return;
      }
    } catch {
      setFormError(t("auth.register.error.network"));
      setIsSubmitting(false);
      return;
    }

    // Auto sign-in after a successful registration.
    await signIn("credentials", { email, password, redirectTo: "/app" });
  }

  const submitDisabled =
    isSubmitting ||
    inviteState.status === "checking" ||
    inviteState.status === "invalid" ||
    (inviteState.status === "idle" && inviteCode.trim() === "");

  return (
    <form className="auth-form" onSubmit={handleSubmit} aria-label={t("auth.register.title")}>
      <div className="auth-form-heading">
        <h2 className="auth-section-title">{t("auth.register.title")}</h2>
        <p className="auth-section-subtitle">{t("auth.register.subtitle")}</p>
      </div>

      {formError ? (
        <div className="auth-form-alert" role="alert">
          {formError}
        </div>
      ) : null}

      <Input
        label={t("auth.register.inviteCode")}
        name="inviteCode"
        type="text"
        autoComplete="off"
        placeholder={t("auth.register.invitePlaceholder")}
        value={inviteCode}
        onChange={(event) => setInviteCode(event.target.value)}
        error={inviteError}
        className="auth-invite-input"
        required
      />
      <InviteStatus state={inviteState} t={t} />

      <Input
        label={t("auth.register.name")}
        name="name"
        type="text"
        autoComplete="name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        required
      />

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
        autoComplete="new-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
      />

      <Button type="submit" className="auth-submit" disabled={submitDisabled}>
        {isSubmitting ? t("auth.register.submitting") : t("auth.register.submit")}
      </Button>

      <p className="auth-alt">
        {t("auth.register.alreadyHaveAccount")} <a href="/auth/login">{t("auth.register.signIn")}</a>
      </p>
    </form>
  );
}

function InviteStatus({ state, t }: { state: InviteState; t: TFunction }) {
  if (state.status === "idle") {
    return (
      <p className="auth-invite-status auth-invite-status--checking">
        {t("auth.register.adminMustProvide")}
      </p>
    );
  }

  if (state.status === "checking") {
    return (
      <p className="auth-invite-status auth-invite-status--checking" aria-live="polite">
        {t("auth.register.checking")}
      </p>
    );
  }

  if (state.status === "valid") {
    return (
      <p className="auth-invite-status auth-invite-status--valid" aria-live="polite">
        {t("auth.register.codeAccepted", { role: roleLabel(state.role, t) })}
      </p>
    );
  }

  // Invalid state is surfaced by the Input's inline error; avoid duplicating it here.
  return null;
}
