import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Header } from "@/components/header";
import { WaitlistSlotGroup } from "@/components/waitlist-slot-group";
import { Button } from "@/shared/ui/button";
import { useSafeMutation, useSafeQuery } from "@/hooks/query/use-safe-query";
import { useCurrentUser } from "@/providers/user-provider";
import { ServiceService } from "@/services/service-service";
import { WaitlistService } from "@/services/waitlist-service";
import { formatDateTime } from "@/utils/datetime";
import type { WaitlistEntry } from "@/types/api";

type GroupBy = "date" | "service" | "none";

const slotKey = (entry: WaitlistEntry) => `${entry.serviceId}::${entry.startTime}`;

export default function BusinessWaitlistPage() {
  const { user } = useCurrentUser();
  const queryClient = useQueryClient();
  const [serviceFilter, setServiceFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [groupBy, setGroupBy] = useState<GroupBy>("date");

  const services = useSafeQuery({ queryKey: ["services"], queryFn: () => ServiceService.list() });

  const filters = useMemo(() => {
    const out: { serviceId?: string; from?: string; to?: string; status: "pending" } = { status: "pending" };
    if (serviceFilter) out.serviceId = serviceFilter;
    if (dateFilter) {
      out.from = new Date(`${dateFilter}T00:00:00`).toISOString();
      out.to = new Date(`${dateFilter}T23:59:59`).toISOString();
    }
    return out;
  }, [serviceFilter, dateFilter]);

  const waitlistQuery = useSafeQuery({
    queryKey: ["waitlist", "business", filters],
    queryFn: () => WaitlistService.list(filters),
    enabled: user.kind === "business",
  });

  const convertMutation = useSafeMutation({
    mutationFn: WaitlistService.convert,
    onSuccess: (booking) => {
      toast.success(`Booked ${booking.client.name} — ${formatDateTime(booking.startTime)}`);
      queryClient.invalidateQueries({ queryKey: ["waitlist"] });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
  });

  const entries = waitlistQuery.data ?? [];
  const groups = groupEntries(entries, groupBy);
  const freedCount = entries.filter((e) => e.slotAvailable).length;
  const sharedCount = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of entries) map.set(slotKey(e), (map.get(slotKey(e)) ?? 0) + 1);
    return Array.from(map.values()).filter((n) => n > 1).length;
  }, [entries]);

  if (user.kind !== "business") {
    return (
      <div className="min-h-full">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <div className="rounded-lg border border-ink-line bg-white p-6 text-sm">
            <p className="font-medium text-ink">Switch to &quot;Business&quot; to manage the waitlist.</p>
          </div>
        </main>
      </div>
    );
  }

  const renderActions = (entry: WaitlistEntry) => (
    <Button
      variant="primary"
      disabled={convertMutation.isPending}
      onClick={() => convertMutation.mutate(entry.id)}
    >
      Convert to booking
    </Button>
  );

  return (
    <div className="min-h-full">
      <Header />
      <main className="mx-auto max-w-4xl space-y-6 p-6">
        <div>
          <h1 className="text-2xl font-semibold text-navy-130">Waitlist</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {entries.length} pending
            {freedCount > 0 && ` · ${freedCount} slot${freedCount > 1 ? "s" : ""} freed up`}
            {sharedCount > 0 && ` · ${sharedCount} slot${sharedCount > 1 ? "s" : ""} with multiple requests`}
          </p>
        </div>

        <div className="grid gap-3 rounded-lg border border-ink-line bg-white p-4 sm:grid-cols-3">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-ink">Service</span>
            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="rounded-md border border-ink-line bg-white px-2 py-1.5 text-sm focus:border-navy-130 focus:outline-none focus:ring-1 focus:ring-navy-130"
            >
              <option value="">All services</option>
              {services.data?.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-ink">Date</span>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="rounded-md border border-ink-line bg-white px-2 py-1.5 text-sm focus:border-navy-130 focus:outline-none focus:ring-1 focus:ring-navy-130"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-ink">Group by</span>
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value as GroupBy)}
              className="rounded-md border border-ink-line bg-white px-2 py-1.5 text-sm focus:border-navy-130 focus:outline-none focus:ring-1 focus:ring-navy-130"
            >
              <option value="date">Date</option>
              <option value="service">Service</option>
              <option value="none">None</option>
            </select>
          </label>
        </div>

        {waitlistQuery.isLoading && <p className="text-sm text-ink-muted">Loading…</p>}

        {!waitlistQuery.isLoading && entries.length === 0 && (
          <div className="rounded-lg border border-dashed border-ink-line bg-white p-8 text-center text-sm text-ink-muted">
            No pending waitlist entries.
          </div>
        )}

        {groups.map((g) => (
          <section key={g.key}>
            {groupBy !== "none" && (
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-ink-muted">{g.label}</h2>
            )}
            <div className="space-y-3">
              {groupBySlot(g.items).map((bucket) => (
                <WaitlistSlotGroup key={bucket.key} entries={bucket.items} renderActions={renderActions} />
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}

type Group = { key: string; label: string; items: WaitlistEntry[] };

function groupEntries(entries: WaitlistEntry[], groupBy: GroupBy): Group[] {
  if (groupBy === "none") return entries.length ? [{ key: "all", label: "", items: entries }] : [];
  const map = new Map<string, Group>();
  for (const e of entries) {
    let key: string;
    let label: string;
    if (groupBy === "date") {
      const d = new Date(e.startTime);
      key = d.toDateString();
      label = d.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" });
    } else {
      key = e.service.id;
      label = e.service.name;
    }
    if (!map.has(key)) map.set(key, { key, label, items: [] });
    map.get(key)!.items.push(e);
  }
  return Array.from(map.values());
}

function groupBySlot(entries: WaitlistEntry[]): { key: string; items: WaitlistEntry[] }[] {
  const map = new Map<string, WaitlistEntry[]>();
  for (const e of entries) {
    const k = slotKey(e);
    if (!map.has(k)) map.set(k, []);
    map.get(k)!.push(e);
  }
  return Array.from(map.entries()).map(([key, items]) => ({ key, items }));
}
