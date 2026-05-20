import { cn } from "@/utils/cn";
import type { WaitlistStatus } from "@/types/api";

const styles: Record<WaitlistStatus, string> = {
  pending: "bg-navy-10 text-navy-130",
  fulfilled: "bg-salmon-20 text-salmon-110",
  cancelled: "bg-ink-line text-ink-muted",
};

export function StatusPill({ status }: { status: WaitlistStatus }) {
  return (
    <span className={cn("inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize", styles[status])}>
      {status}
    </span>
  );
}
