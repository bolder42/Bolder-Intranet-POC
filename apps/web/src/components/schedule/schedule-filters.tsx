"use client";

import { useI18n } from "@/lib/i18n";

import type { ScheduleKindFilter } from "./format";

const KIND_OPTIONS: Array<{
  value: ScheduleKindFilter;
  labelKey:
    | "schedule.filter.all"
    | "schedule.kind.milestones"
    | "schedule.kind.deadlines";
}> = [
  { value: "all", labelKey: "schedule.filter.all" },
  { value: "milestone", labelKey: "schedule.kind.milestones" },
  { value: "deadline", labelKey: "schedule.kind.deadlines" },
];

export interface ScheduleFiltersProps {
  kind: ScheduleKindFilter;
  query: string;
  onKindChange: (kind: ScheduleKindFilter) => void;
  onQueryChange: (query: string) => void;
}

/**
 * Read-only toolbar controls available to every project member. They narrow the
 * calendar chips and the grouped list together; write controls stay separate.
 */
export function ScheduleFilters({
  kind,
  query,
  onKindChange,
  onQueryChange,
}: ScheduleFiltersProps) {
  const { t } = useI18n();

  return (
    <div className="schedule-filters">
      <div className="schedule-filter-kinds" role="group" aria-label={t("schedule.filter.label")}>
        {KIND_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`schedule-filter-kind${kind === option.value ? " schedule-filter-kind-active" : ""}`}
            aria-pressed={kind === option.value}
            onClick={() => onKindChange(option.value)}
          >
            {t(option.labelKey)}
          </button>
        ))}
      </div>

      <input
        type="search"
        className="schedule-filter-search"
        aria-label={t("schedule.search.label")}
        placeholder={t("schedule.search.placeholder")}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
    </div>
  );
}
