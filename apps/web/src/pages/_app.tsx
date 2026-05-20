import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { AppProps } from "next/app";
import { useEffect, useState } from "react";
import { Toaster, toast } from "sonner";
import { UserProvider } from "@/providers/user-provider";
import "@/styles/globals.css";

export default function App({ Component, pageProps }: AppProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 30_000, refetchOnWindowFocus: false },
        },
      }),
  );

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const el = target?.closest("[data-sonner-toast]") as HTMLElement | null;
      if (!el) return;
      if ((target as HTMLElement).closest("button")) return;
      const id = el.getAttribute("data-id");
      if (id) toast.dismiss(id);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <UserProvider>
        <Component {...pageProps} />
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{ className: "cursor-pointer" }}
        />
      </UserProvider>
    </QueryClientProvider>
  );
}
