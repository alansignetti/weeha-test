import { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { formatDateTime } from "@/utils/datetime";
import type { WaitlistEntry } from "@/types/api";
import { StatusPill } from "@/shared/ui/status-pill";

type Props = {
  entry: WaitlistEntry;
  showClient?: boolean;
  actions?: ReactNode;
  hideService?: boolean;
  hideStartTime?: boolean;
  hideSlotFreedBadge?: boolean;
};

export function WaitlistRow({
  entry,
  showClient,
  actions,
  hideService,
  hideStartTime,
  hideSlotFreedBadge,
}: Props) {
  const slotFreed = entry.status === "pending" && entry.slotAvailable;
  return (
    <li
      className={cn(
        "flex flex-col gap-3 border-b border-ink-line p-4 sm:flex-row sm:items-center sm:justify-between",
        slotFreed && !hideSlotFreedBadge && "bg-salmon-10",
      )}
    >
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          {!hideService && <span className="font-medium text-ink">{entry.service.name}</span>}
          <StatusPill status={entry.status} />
          {slotFreed && !hideSlotFreedBadge && (
            <span className="inline-flex rounded-full bg-salmon-90 px-2 py-0.5 text-xs font-medium text-navy-130">
              Slot is now free
            </span>
          )}
        </div>
        <div className="text-sm text-ink-muted">
          {!hideStartTime && <>{formatDateTime(entry.startTime)}</>}
          {showClient && (
            <>
              {!hideStartTime && " · "}
              {entry.client.name} · {entry.client.phone}
            </>
          )}
        </div>
        {entry.notes && <p className="text-sm italic text-ink-muted">&ldquo;{entry.notes}&rdquo;</p>}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </li>
  );
}
