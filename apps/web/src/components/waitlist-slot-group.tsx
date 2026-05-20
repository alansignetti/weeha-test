import { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { formatDateTime } from "@/utils/datetime";
import type { WaitlistEntry } from "@/types/api";
import { WaitlistRow } from "./waitlist-row";

type Props = {
  entries: WaitlistEntry[];
  renderActions: (entry: WaitlistEntry) => ReactNode;
};

export function WaitlistSlotGroup({ entries, renderActions }: Props) {
  if (entries.length === 0) return null;
  const first = entries[0];
  const isShared = entries.length > 1;
  const anyFreed = entries.some((e) => e.status === "pending" && e.slotAvailable);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-ink-line bg-white shadow-sm",
        isShared && "border-navy-90 ring-1 ring-navy-90/30",
        anyFreed && "bg-salmon-10",
      )}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-ink-line bg-navy-10 px-4 py-2 text-sm">
        <span className="font-medium text-navy-130">{formatDateTime(first.startTime)}</span>
        <span className="text-ink-muted">·</span>
        <span className="text-ink">{first.service.name}</span>
        {isShared && (
          <span className="ml-auto inline-flex rounded-full bg-navy-130 px-2 py-0.5 text-xs font-medium text-cream-100">
            {entries.length} people waiting
          </span>
        )}
        {anyFreed && (
          <span className={cn("inline-flex rounded-full bg-salmon-90 px-2 py-0.5 text-xs font-medium text-navy-130", !isShared && "ml-auto")}>
            Slot is now free
          </span>
        )}
      </div>
      <ul>
        {entries.map((entry) => (
          <WaitlistRow
            key={entry.id}
            entry={entry}
            showClient
            hideService
            hideStartTime
            hideSlotFreedBadge
            actions={renderActions(entry)}
          />
        ))}
      </ul>
    </div>
  );
}
