import Link from "next/link";
import { useRouter } from "next/router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Header } from "@/components/header";
import { WaitlistRow } from "@/components/waitlist-row";
import { Button } from "@/shared/ui/button";
import { StatusPill } from "@/shared/ui/status-pill";
import { useSafeMutation, useSafeQuery } from "@/hooks/query/use-safe-query";
import { useCurrentUser } from "@/providers/user-provider";
import { BookingService } from "@/services/booking-service";
import { WaitlistService } from "@/services/waitlist-service";
import { formatDateTime, formatPrice } from "@/utils/datetime";

export default function MyWaitlistPage() {
  const { user } = useCurrentUser();
  const router = useRouter();
  const queryClient = useQueryClient();
  const clientId = user.kind === "client" ? user.clientId : undefined;

  const waitlistQuery = useSafeQuery({
    queryKey: ["waitlist", "mine", clientId ?? null],
    queryFn: () => WaitlistService.list({ clientId }),
    enabled: Boolean(clientId),
  });

  const bookingsQuery = useSafeQuery({
    queryKey: ["bookings", "mine", clientId ?? null],
    queryFn: () => BookingService.list({ clientId }),
    enabled: Boolean(clientId),
  });

  const cancelEntry = useSafeMutation({
    mutationFn: WaitlistService.cancel,
    onSuccess: () => {
      toast.success("Removed from waitlist");
      queryClient.invalidateQueries({ queryKey: ["waitlist"] });
    },
  });

  const cancelBooking = useSafeMutation({
    mutationFn: BookingService.cancel,
    onSuccess: () => {
      toast.success("Booking cancelled");
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["waitlist"] });
    },
  });

  if (user.kind !== "client") {
    return (
      <div className="min-h-full">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <div className="rounded-lg border border-ink-line bg-white p-6 text-sm">
            <p className="font-medium text-ink">Switch to a client to view a personal waitlist.</p>
            <p className="mt-1 text-ink-muted">Use the &quot;View as&quot; selector in the header.</p>
          </div>
        </main>
      </div>
    );
  }

  const entries = waitlistQuery.data ?? [];
  const pending = entries.filter((e) => e.status === "pending");
  const history = entries.filter((e) => e.status !== "pending");
  const bookings = bookingsQuery.data ?? [];

  return (
    <div className="min-h-full">
      <Header />
      <main className="mx-auto max-w-3xl space-y-8 p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-navy-130">Your bookings &amp; waitlist</h1>
            <p className="mt-1 text-sm text-ink-muted">Manage your upcoming visits.</p>
          </div>
          <Link href={{ pathname: "/book", query: router.query }}>
            <Button variant="primary">Book another</Button>
          </Link>
        </div>

        <section>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-ink-muted">Confirmed bookings</h2>
          {bookingsQuery.isLoading && <p className="text-sm text-ink-muted">Loading…</p>}
          {!bookingsQuery.isLoading && bookings.length === 0 && (
            <div className="rounded-lg border border-dashed border-ink-line bg-white p-6 text-center text-sm text-ink-muted">
              You have no bookings yet.
            </div>
          )}
          {bookings.length > 0 && (
            <ul className="overflow-hidden rounded-lg border border-ink-line bg-white shadow-sm">
              {bookings.map((b) => (
                <li key={b.id} className="flex flex-col gap-3 border-b border-ink-line p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="font-medium text-ink">{b.service.name}</div>
                    <div className="text-sm text-ink-muted">
                      {formatDateTime(b.startTime)} · {b.service.durationMinutes} min · {formatPrice(b.service.priceCents)}
                    </div>
                  </div>
                  <Button variant="danger" disabled={cancelBooking.isPending} onClick={() => cancelBooking.mutate(b.id)}>
                    Cancel booking
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-ink-muted">On the waitlist</h2>
          {waitlistQuery.isLoading && <p className="text-sm text-ink-muted">Loading…</p>}
          {!waitlistQuery.isLoading && pending.length === 0 && (
            <div className="rounded-lg border border-dashed border-ink-line bg-white p-6 text-center text-sm text-ink-muted">
              You&apos;re not on any waitlists right now.
            </div>
          )}
          {pending.length > 0 && (
            <ul className="overflow-hidden rounded-lg border border-ink-line bg-white shadow-sm">
              {pending.map((e) => (
                <WaitlistRow
                  key={e.id}
                  entry={e}
                  actions={
                    <Button variant="danger" disabled={cancelEntry.isPending} onClick={() => cancelEntry.mutate(e.id)}>
                      Cancel
                    </Button>
                  }
                />
              ))}
            </ul>
          )}
        </section>

        {history.length > 0 && (
          <section>
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-ink-muted">History</h2>
            <ul className="overflow-hidden rounded-lg border border-ink-line bg-white">
              {history.map((e) => (
                <li key={e.id} className="flex items-center gap-2 border-b border-ink-line p-4 text-sm">
                  <span className="font-medium text-ink">{e.service.name}</span>
                  <StatusPill status={e.status} />
                  <span className="ml-auto text-ink-muted">{formatDateTime(e.startTime)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
