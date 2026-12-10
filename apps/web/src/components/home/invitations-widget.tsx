"use client";

import { useEffect, useState, useTransition } from "react";
import { getInviteStatus, type Invite } from "@bolder/shared";
import { manageInvites } from "@/app/app/invite-actions";
import { useI18n } from "@/lib/i18n";
import { getRoleLabel } from "@/lib/utils";

const STATUS_KEYS = {
  active: "invites.status.active",
  used: "invites.status.used",
  revoked: "invites.status.revoked",
  expired: "invites.status.expired",
} as const;

export function InvitationsWidget() {
  const { t, intlLocale } = useI18n();
  const [invites, setInvites] = useState<Invite[]>([]);
  const [role, setRole] = useState("dev");
  const [days, setDays] = useState("7");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [pending, startTransition] = useTransition();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    let active = true;
    manageInvites("list")
      .then((result) => {
        if (!active) return;
        setInvites(result.invites ?? []);
        setError(result.error ?? "");
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError(t("invites.errors.load"));
        setLoading(false);
      });
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [t]);

  function run(operation: "list" | "create" | "revoke", id?: number) {
    setError("");
    setMessage("");
    startTransition(async () => {
      try {
        const result = await manageInvites(operation, {
          role,
          expiresInDays: Number(days),
          ...(id ? { id } : {}),
        });
        if (result.error) {
          setError(result.error);
          return;
        }
        if (result.invites) setInvites(result.invites);
        if (result.invite) {
          const invite = result.invite;
          setInvites((current) => [invite, ...current.filter((item) => item.id !== invite.id)]);
          setMessage(operation === "create" ? t("invites.created") : t("invites.revokedMessage"));
        }
        setNow(Date.now());
      } catch {
        setError(t("invites.errors.connection"));
      }
    });
  }

  async function copy(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setError("");
      setMessage(t("invites.copied"));
    } catch {
      setError(t("invites.copyError"));
    }
  }

  return (
    <section className="leadership-panel" aria-labelledby="invites-title">
      <div className="leadership-heading">
        <div>
          <h2 id="invites-title" className="widget-title">
            {t("invites.title")}
          </h2>
          <p className="dashboard-meta">{t("invites.shareHint")}</p>
          <a href="/auth/register">{t("invites.openRegistration")}</a>
        </div>
        <button type="button" disabled={loading || pending} onClick={() => run("list")}>
          {t("invites.refresh")}
        </button>
      </div>
      <form
        className="invite-form"
        onSubmit={(event) => {
          event.preventDefault();
          run("create");
        }}
      >
        <label>
          {t("invites.accountRole")}
          <select value={role} onChange={(event) => setRole(event.target.value)}>
            <option value="dev">{t("roles.dev")}</option>
            <option value="tech_lead">{t("roles.techLead")}</option>
            <option value="admin">{t("roles.admin")}</option>
          </select>
        </label>
        <label>
          {t("invites.expiresInDays")}
          <input
            type="number"
            min="1"
            max="365"
            required
            value={days}
            onChange={(event) => setDays(event.target.value)}
          />
        </label>
        <button type="submit" disabled={loading || pending}>
          {t("invites.generate")}
        </button>
      </form>
      {message && <p role="status">{message}</p>}
      {error && (
        <p role="alert" className="settings-error">
          {error}
        </p>
      )}
      {loading ? (
        <p role="status">{t("invites.loading")}</p>
      ) : !error && invites.length === 0 ? (
        <p className="dashboard-meta">{t("invites.empty")}</p>
      ) : null}
      {invites.length > 0 && (
        <div className="leadership-table-scroll">
          <table className="leadership-table">
            <caption className="sr-only">{t("invites.caption")}</caption>
            <thead>
              <tr>
                <th>{t("invites.code")}</th>
                <th>{t("invites.role")}</th>
                <th>{t("invites.status")}</th>
                <th>{t("invites.expires")}</th>
                <th>{t("invites.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {invites.map((invite) => {
                const status = getInviteStatus(invite, now);
                return (
                  <tr key={invite.id}>
                    <td>
                      <code>{invite.code}</code>
                    </td>
                    <td>{getRoleLabel(invite.role, t)}</td>
                    <td>{t(STATUS_KEYS[status])}</td>
                    <td>{new Date(invite.expiresAt).toLocaleString(intlLocale)}</td>
                    <td>
                      {status === "active" && (
                        <div className="invite-actions">
                          <button
                            type="button"
                            onClick={() => copy(invite.code)}
                            aria-label={t("invites.copyAria", { code: invite.code })}
                          >
                            {t("invites.copy")}
                          </button>
                          <button
                            type="button"
                            disabled={pending}
                            onClick={() => run("revoke", invite.id)}
                            aria-label={t("invites.revokeAria", { code: invite.code })}
                          >
                            {t("invites.revoke")}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
