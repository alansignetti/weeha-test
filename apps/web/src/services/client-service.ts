import { Fetcher } from "@/utils/fetcher";
import type { Client } from "@/types/api";

namespace ClientService {
  export const list = () => Fetcher.get<Client[]>("/clients");
  export const getById = (id: string) => Fetcher.get<Client>(`/clients/${id}`);
}

export { ClientService };
