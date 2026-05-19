import { Header } from "@/components/header";
import { useSafeQuery } from "@/hooks/query/use-safe-query";
import { useCurrentUser } from "@/providers/user-provider";
import { BookingService } from "@/services/booking-service";
import { ServiceService } from "@/services/service-service";

export default function HomePage() {
  const { user } = useCurrentUser();
  const services = useSafeQuery({ queryKey: ["services"], queryFn: () => ServiceService.list() });
  const bookings = useSafeQuery({ queryKey: ["bookings"], queryFn: () => BookingService.list() });

  return (
    <div className="min-h-full">
      <Header />
      <main className="mx-auto max-w-4xl space-y-8 p-6">
        <section>
          <h1 className="text-xl font-semibold">Starter smoke-test</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Current user: <span className="font-mono">{user.kind === "business" ? "business" : user.clientId}</span>.
            Switch using the dropdown in the header.
          </p>
          <p className="mt-1 text-sm text-neutral-600">
            Read the <code className="rounded bg-neutral-100 px-1 py-0.5">README.md</code> at the repo root for the full
            challenge brief. Then start building the Waitlist feature.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-neutral-500">Services</h2>
          {services.isLoading && <p className="text-sm text-neutral-500">Loading…</p>}
          <ul className="divide-y divide-neutral-200 rounded-md border border-neutral-200 bg-white">
            {services.data?.map((s) => (
              <li key={s.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <span>{s.name}</span>
                <span className="text-neutral-500">
                  {s.durationMinutes} min · ${(s.priceCents / 100).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-neutral-500">Existing bookings</h2>
          {bookings.isLoading && <p className="text-sm text-neutral-500">Loading…</p>}
          <ul className="divide-y divide-neutral-200 rounded-md border border-neutral-200 bg-white">
            {bookings.data?.map((b) => (
              <li key={b.id} className="px-4 py-3 text-sm">
                <div className="font-medium">{b.service.name}</div>
                <div className="text-neutral-500">
                  {new Date(b.startTime).toLocaleString()} · {b.client.name}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
