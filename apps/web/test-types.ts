import { useMutation, type UseMutationOptions } from "@tanstack/react-query";

type TData = string;
type TError = Error;
type TVariables = { x: number };

const opts: UseMutationOptions<TData, TError, TVariables> = {
  onError: (error, variables, context) => {
    // This is the 3-param signature from the spec
    console.log(error, variables, context);
  },
};
