import { Fetcher } from "@/utils/fetcher";
import type { Service } from "@/types/api";

namespace ServiceService {
  export const list = () => Fetcher.get<Service[]>("/services");
}

export { ServiceService };
