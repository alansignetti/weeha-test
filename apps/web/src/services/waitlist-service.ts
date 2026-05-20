import { Fetcher } from "@/utils/fetcher";
import type { Booking, WaitlistEntry, WaitlistStatus } from "@/types/api";

export type CreateWaitlistInput = {
  serviceId: string;
  clientId: string;
  startTime: string;
  notes?: string;
};

export type WaitlistListFilters = {
  from?: string;
  to?: string;
  serviceId?: string;
  clientId?: string;
  status?: WaitlistStatus;
};

namespace WaitlistService {
  export const list = (filters: WaitlistListFilters = {}) =>
    Fetcher.get<WaitlistEntry[]>("/waitlist", { query: filters });

  export const create = (input: CreateWaitlistInput) => Fetcher.post<WaitlistEntry>("/waitlist", input);

  export const cancel = (id: string) => Fetcher.del<WaitlistEntry>(`/waitlist/${id}`);

  export const convert = (id: string) => Fetcher.post<Booking>(`/waitlist/${id}/convert`);
}

export { WaitlistService };
