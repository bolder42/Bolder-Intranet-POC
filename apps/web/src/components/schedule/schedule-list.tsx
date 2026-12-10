"use client";

import { useState } from "react";
import type { ScheduleItem } from "@bolder/shared";
import { Button } from "@/components/ui";

import { useI18n } from "@/lib/i18n";
import { DeleteScheduleItem } from "./delete-schedule-item";
import { formatDate, groupScheduleItems, paginate } from "./format";
import { SchedulePagination } from "./schedule-pagination";

type SectionId = "overdue" | "upcoming" | "past";

const INITIAL_PAGES: Record<SectionId, number> = { overdue: 1, upcoming: 1, past: 1 };

export interface ScheduleListProps {
  projectId: string;
  items: ScheduleItem[];
  /** `yyyy-mm-dd` UTC key for "today". */
  today: string;
  canWrite?: boolean;
  onEdit?: (item: ScheduleItem) => void;
  /** True when the toolbar filters are narrowing the list. */
  filtersActive?: boolean;
}

/**
 * Grouped, paginated list view: overdue deadlines, upcoming items and past
 * milestones. Each group shows its total count and up to five entries per page;
 * groups that fit on a single page render no pager. Writers get inline edit +
 * delete controls.
 */
export function ScheduleList({
  projectId,
  items,
  today,
  canWrite = false,
  onEdit,
  filtersActive = false,
}: ScheduleListProps) {
  const { t, locale } = useI18n();
  const [pages, setPages] = useState<Record<SectionId, number>>(INITIAL_PAGES);

  if (items.length === 0) {
    return (
      <p className="schedule-empty">
        {filtersActive ? t("schedule.emptyFiltered") : t("schedule.empty")}
      </p>
    );
  }

  const groups = groupScheduleItems(items, today);
  const allSections: Array<{
    id: SectionId;
    title: string;
    items: ScheduleItem[];
    overdue: boolean;
  }> = [
    { id: "overdue", title: t("schedule.group.overdue"), items: groups.overdue, overdue: true },
    { id: "upcoming", title: t("schedule.group.upcoming"), items: groups.upcoming, overdue: false },
    { id: "past", title: t("schedule.group.past"), items: groups.past, overdue: false },
  ];
  const sections = allSections.filter((section) => section.items.length > 0);

  return (
    <section className="schedule-list" aria-label={t("schedule.list")}>
      {sections.map((section) => {
        const current = paginate(section.items, pages[section.id]);
        return (
          <div key={section.id} className="schedule-list-group">
            <h2
              className={`schedule-list-title${section.overdue ? " schedule-list-title-overdue" : ""}`}
            >
              {section.title} <span className="schedule-list-count">({section.items.length})</span>
            </h2>
            <ul className="schedule-items">
              {current.items.map((item) => (
                <li
                  key={item.id}
                  className={`schedule-item${section.overdue ? " schedule-item-overdue" : ""}`}
                >
                  <div className="schedule-item-main">
                    <span className={`schedule-kind schedule-kind-${item.kind}`}>
                      {t(
                        item.kind === "milestone"
                          ? "schedule.kind.milestone"
                          : "schedule.kind.deadline",
                      )}
                    </span>
                    <span className="schedule-item-title">{item.title}</span>
                    <time
                      className="schedule-item-date"
                      dateTime={new Date(item.dueAt).toISOString()}
                    >
                      {formatDate(item.dueAt, locale)}
                    </time>
                  </div>
                  {item.description ? (
                    <p className="schedule-item-description">{item.description}</p>
                  ) : null}
                  {canWrite ? (
                    <div className="schedule-item-actions">
                      <Button type="button" variant="secondary" onClick={() => onEdit?.(item)}>
                        {t("common.edit")}
                      </Button>
                      <DeleteScheduleItem
                        projectId={projectId}
                        itemId={item.id}
                        itemTitle={item.title}
                      />
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
            <SchedulePagination
              label={t("schedule.pagination", { group: section.title })}
              page={current.page}
              totalPages={current.totalPages}
              onPageChange={(page) => setPages((previous) => ({ ...previous, [section.id]: page }))}
            />
          </div>
        );
      })}
    </section>
  );
}
