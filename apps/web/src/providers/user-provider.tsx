import { useRouter } from "next/router";
import { createContext, ReactNode, useContext, useMemo } from "react";

export type CurrentUser =
  | { kind: "business" }
  | { kind: "client"; clientId: string };

const UserContext = createContext<{
  user: CurrentUser;
  setAs: (value: string) => void;
} | null>(null);

const parseAs = (raw: string | string[] | undefined): CurrentUser => {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value || value === "business") return { kind: "business" };
  if (value.startsWith("client-")) return { kind: "client", clientId: value };
  return { kind: "business" };
};

export function UserProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const user = useMemo(() => parseAs(router.query.as), [router.query.as]);

  const setAs = (value: string) => {
    const next = { ...router.query, as: value };
    router.replace({ pathname: router.pathname, query: next }, undefined, { shallow: true });
  };

  return <UserContext.Provider value={{ user, setAs }}>{children}</UserContext.Provider>;
}

export const useCurrentUser = () => {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useCurrentUser must be used inside <UserProvider>");
  return ctx;
};
