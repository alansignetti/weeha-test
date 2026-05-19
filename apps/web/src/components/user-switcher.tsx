import { ClientService } from "@/services/client-service";
import { useCurrentUser } from "@/providers/user-provider";
import { useSafeQuery } from "@/hooks/query/use-safe-query";

export function UserSwitcher() {
  const { user, setAs } = useCurrentUser();
  const { data: clients } = useSafeQuery({
    queryKey: ["clients"],
    queryFn: () => ClientService.list(),
  });

  const value = user.kind === "business" ? "business" : user.clientId;

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-neutral-600">View as</span>
      <select
        value={value}
        onChange={(e) => setAs(e.target.value)}
        className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-sm"
      >
        <option value="business">Business (salon owner)</option>
        {clients?.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
    </label>
  );
}
