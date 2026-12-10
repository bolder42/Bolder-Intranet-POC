"use client";

import { Button } from "@/components/ui";

import { useI18n } from "@/lib/i18n";

export interface SchedulePaginationProps {
  /** Accessible name for this pagination control (one per list group). */
  label: string;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

/**
 * Previous / Next pager for a single list group. Renders nothing when the group
 * fits on one page.
 */
export function SchedulePagination({
  label,
  page,
  totalPages,
  onPageChange,
}: SchedulePaginationProps) {
  const { t } = useI18n();

  if (totalPages <= 1) return null;

  return (
    <nav className="schedule-pagination" aria-label={label}>
      <Button
        type="button"
        variant="secondary"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        {t("common.previous")}
      </Button>
      <span className="schedule-pagination-status" aria-live="polite">
        {t("common.pageOf", { page, total: totalPages })}
      </span>
      <Button
        type="button"
        variant="secondary"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        {t("common.next")}
      </Button>
    </nav>
  );
}
