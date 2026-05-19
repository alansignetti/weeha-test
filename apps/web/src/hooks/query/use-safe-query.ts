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

export const useSafeMutation = <
  TData,
  TVariables,
  TError = unknown,
  TContext = unknown,
>(
  options: UseMutationOptions<TData, TError, TVariables, TContext>,
) =>
  useMutation<TData, TError, TVariables, TContext>({
    ...options,
    onError: (error, variables, context, failureCount) => {
      errorHandler(error);
      options.onError?.(error, variables, context, failureCount);
    },
  });
