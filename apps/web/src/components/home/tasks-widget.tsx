"use client";

import { useState } from "react";

import { PlusIcon } from "@/components/shell/icons";
import { useI18n } from "@/lib/i18n";

const TABS = [
  { id: "thisWeek", labelKey: "home.tab.thisWeek" },
  { id: "thisMonth", labelKey: "home.tab.thisMonth" },
  { id: "all", labelKey: "home.tab.all" },
  { id: "done", labelKey: "home.tab.done" },
] as const;
type Tab = (typeof TABS)[number]["id"];

interface PlaceholderTask {
  id: number;
  nameKey: "home.placeholder.review" | "home.placeholder.updateWiki" | "home.placeholder.syncDesign";
  dueDateKey: "home.placeholder.today" | "home.placeholder.tomorrow" | "home.placeholder.oct12";
  done: boolean;
}

const PLACEHOLDER_TASKS: PlaceholderTask[] = [
  { id: 1, nameKey: "home.placeholder.review", dueDateKey: "home.placeholder.today", done: false },
  {
    id: 2,
    nameKey: "home.placeholder.updateWiki",
    dueDateKey: "home.placeholder.tomorrow",
    done: false,
  },
  {
    id: 3,
    nameKey: "home.placeholder.syncDesign",
    dueDateKey: "home.placeholder.oct12",
    done: true,
  },
];

export interface TasksWidgetProps {
  totalCount: number;
}

/**
 * Tasks dashboard widget with filter chips and a mini table.
 *
 * Task counts come from the home summary; the table rows are placeholders
 * because the summary only exposes aggregate counts in the current API.
 *
 * Filter chips update visual state but do not yet filter rows — until the
 * tasks API exposes per-row data the chips are decorative. Rendered as a
 * plain button group (aria-pressed) rather than role="tablist" because
 * there is no associated tabpanel wiring.
 */
export function TasksWidget({ totalCount }: TasksWidgetProps) {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<Tab>("thisWeek");
  const [tasks, setTasks] = useState(PLACEHOLDER_TASKS);
  const activeLabel = t(TABS.find((tab) => tab.id === activeTab)?.labelKey ?? "home.tab.thisWeek");

  return (
    <section aria-labelledby="tasks-title">
      <h2 id="tasks-title" className="widget-title">
        {t("home.tasks")}
      </h2>
      <div className="widget-tabs" role="group" aria-label={t("home.taskFilters")}>
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active}
              className={["widget-tab", active ? "active" : ""].join(" ")}
              onClick={() => setActiveTab(tab.id)}
            >
              {t(tab.labelKey)}
            </button>
          );
        })}
      </div>
      <div className="widget-table" aria-label={`${t("home.tasks")} ${activeLabel}`}>
        <div className="widget-table-header">
          <span>{t("home.taskName")}</span>
          <span>{t("home.taskDueDate")}</span>
        </div>
        {tasks.map((task) => {
          const name = t(task.nameKey);
          return (
            <div key={task.id} className="widget-table-row">
              <input
                type="checkbox"
                className="widget-checkbox"
                checked={task.done}
                onChange={() =>
                  setTasks((current) =>
                    current.map((item) =>
                      item.id === task.id ? { ...item, done: !item.done } : item,
                    ),
                  )
                }
                aria-label={
                  task.done
                    ? t("home.markAsNotDone", { name })
                    : t("home.markAsDone", { name })
                }
              />
              <span style={{ textDecoration: task.done ? "line-through" : undefined }}>
                {name}
              </span>
              <span className="widget-row-date">{t(task.dueDateKey)}</span>
            </div>
          );
        })}
        {/* Placeholder add affordance — wired up once the Tasks module is implemented. */}
        <button
          type="button"
          className="widget-add-row"
          disabled
          aria-label={t("home.createTaskPlaceholder")}
        >
          <PlusIcon width={16} height={16} />
          <span>{t("home.newTask")}</span>
        </button>
      </div>
      <p className="dashboard-meta" style={{ marginTop: 8 }}>
        {totalCount === 1
          ? t("home.taskTotalOne", { count: totalCount })
          : t("home.taskTotalOther", { count: totalCount })}
      </p>
    </section>
  );
}
