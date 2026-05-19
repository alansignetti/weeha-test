import Link from "next/link";
import { UserSwitcher } from "./user-switcher";

export function Header() {
  return (
    <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-6 py-3">
      <Link href="/" className="font-semibold tracking-tight">
        Weeha · Tech Challenge
      </Link>
      <UserSwitcher />
    </header>
  );
}
