import { toast } from "sonner";
import { FetcherError } from "./fetcher";

export const errorHandler = (error: unknown) => {
  if (error instanceof FetcherError) {
    toast.error(error.message);
    return;
  }
  if (error instanceof Error) {
    toast.error(error.message);
    return;
  }
  toast.error("Something went wrong");
};
