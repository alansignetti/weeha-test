import Link from "next/link";
import { useRouter } from "next/router";
import { useCurrentUser } from "@/providers/user-provider";
import { cn } from "@/utils/cn";
import { UserSwitcher } from "./user-switcher";
import { WeehaLogo } from "./weeha-logo";

const navItem = "px-3 py-1.5 rounded-md text-sm font-medium transition-colors";

export function Header() {
  const { user } = useCurrentUser();
  const router = useRouter();
  const isActive = (href: string) => router.pathname === href;

  const links =
    user.kind === "business"
      ? [{ href: "/business/waitlist", label: "Waitlist" }]
      : [
          { href: "/book", label: "Book" },
          { href: "/my-waitlist", label: "My bookings" },
        ];

  return (
    <header className="border-b border-ink-line bg-cream-100">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-3">
        <Link href="/" className="flex items-center gap-3" aria-label="Weeha home">
          <WeehaLogo className="h-7 w-auto" />
          <span className="hidden text-xs font-normal text-ink-muted sm:inline">Salon bookings</span>
        </Link>
        <nav className="hidden gap-1 sm:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={{ pathname: l.href, query: router.query }}
              className={cn(
                navItem,
                isActive(l.href)
                  ? "bg-navy-130 text-cream-100"
                  : "text-navy-130 hover:bg-navy-10"
              )}>
              {l.label}
            </Link>
          ))}
        </nav>
        <UserSwitcher />
      </div>
    </header>
  );
}
