import { UseMutationOptions } from "@tanstack/react-query";

type Test = UseMutationOptions<
  string, // TData
  Error,  // TError
  { x: number }, // TVariables
  unknown // TContext
>;

// Expected: the onError property should tell us the signature
const x: Test = {
  onError: (error, variables, context) => {
    // 3-param version (from spec)
  },
};

const y: Test = {
  onError: (error, variables, context, failureCount) => {
    // 4-param version (from implementer)
  },
};
