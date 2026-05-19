import { UseMutationOptions } from "@tanstack/react-query";

// Test: what parameters does onError accept?
type TestMutation = UseMutationOptions<string, Error, { x: number }>;
type OnErrorCallback = TestMutation extends { onError?: infer T } ? T : never;

// This will let us see if 3 or 4 params are expected
const check: OnErrorCallback = (err, vars, ctx) => {
  console.log(err, vars, ctx);
};
