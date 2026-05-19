import { Fetcher } from "@/utils/fetcher";
import type { Booking } from "@/types/api";

export type CreateBookingInput = {
  serviceId: string;
  clientId: string;
  startTime: string; // ISO
};

namespace BookingService {
  export const list = (filters: { from?: string; to?: string; serviceId?: string; clientId?: string } = {}) =>
    Fetcher.get<Booking[]>("/bookings", { query: filters });

  export const create = (input: CreateBookingInput) => Fetcher.post<Booking>("/bookings", input);

  export const cancel = (id: string) => Fetcher.del<Booking>(`/bookings/${id}`);
}

export { BookingService };
