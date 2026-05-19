import {
  useMutation,
  useQuery,
  type UseMutationOptions,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { errorHandler } from "@/utils/error-handler";

export const useSafeQuery = <TData, TError = unknown>(
  options: UseQueryOptions<TData, TError>,
) => useQuery<TData, TError>(options);

export const useSafeMutation = <TData, TVariables, TError = unknown>(
  options: UseMutationOptions<TData, TError, TVariables>,
) =>
  useMutation<TData, TError, TVariables>({
    ...options,
    onError: (error, variables, onMutateResult, context) => {
      errorHandler(error);
      options.onError?.(error, variables, onMutateResult, context);
    },
  });
