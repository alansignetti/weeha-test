import Link from "next/link";
import { useRouter } from "next/router";
import { Header } from "@/components/header";
import { Button } from "@/shared/ui/button";
import { useCurrentUser } from "@/providers/user-provider";

export default function HomePage() {
  const { user } = useCurrentUser();
  const router = useRouter();

  return (
    <div className="min-h-full">
      <Header />
      <main className="mx-auto max-w-3xl space-y-8 p-6">
        <section className="rounded-xl border border-ink-line bg-white p-8 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-salmon-110">Salon bookings demo</p>
          <h1 className="mt-2 text-3xl font-semibold text-navy-130">
            {user.kind === "business" ? "Manage your waitlist" : "Book a service, or join the waitlist"}
          </h1>
          <p className="mt-2 max-w-prose text-sm text-ink-muted">
            {user.kind === "business"
              ? "Review pending requests, see when slots free up, and convert entries into confirmed bookings."
              : "Pick a service and time. If it's already booked, join the waitlist and we'll let you know if it frees up."}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {user.kind === "business" ? (
              <Link href={{ pathname: "/business/waitlist", query: router.query }}>
                <Button variant="primary">Open waitlist</Button>
              </Link>
            ) : (
              <>
                <Link href={{ pathname: "/book", query: router.query }}>
                  <Button variant="primary">Book a service</Button>
                </Link>
                <Link href={{ pathname: "/my-waitlist", query: router.query }}>
                  <Button variant="ghost">My waitlist</Button>
                </Link>
              </>
            )}
          </div>
        </section>

        <section className="text-sm text-ink-muted">
          <p>
            Use the <span className="font-medium text-ink">View as</span> selector in the header to switch between the
            business and seeded clients. There is no real auth — the <code className="rounded bg-navy-10 px-1 py-0.5">?as=</code>{" "}
            query param drives the current user.
          </p>
        </section>
      </main>
    </div>
  );
}
