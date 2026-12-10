"use client";

import type { ProjectParticipant } from "@bolder/shared";

import { UserAvatar } from "@/components/user/user-avatar";
import { useI18n } from "@/lib/i18n";
import { getRoleLabel } from "@/lib/utils";

export function Participants({ members }: { members: ProjectParticipant[] }) {
  const { t } = useI18n();
  const summary =
    members.length === 1
      ? t("projects.participantsOne", { count: members.length })
      : t("projects.participantsOther", { count: members.length });

  return (
    <details className="project-participants">
      <summary>
        {summary}
        {members.length
          ? ` · ${members
              .slice(0, 3)
              .map((member) => member.user.name)
              .join(", ")}${members.length > 3 ? "…" : ""}`
          : ""}
      </summary>
      <ul className="list-plain">
        {members.map((member) => (
          <li key={member.id}>
            <span className="participant-head">
              <UserAvatar name={member.user.name} image={member.user.image} size={22} />
              <strong>{member.user.name}</strong> · {getRoleLabel(member.user.role, t)}
            </span>
            <br />
            {member.user.email}
          </li>
        ))}
      </ul>
    </details>
  );
}
