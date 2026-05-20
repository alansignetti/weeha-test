import type { ZodSchema } from "zod";

export const withZodSchema = <T extends object>(schema: ZodSchema<T>) =>
  (values: T): Partial<Record<keyof T, string>> => {
    const result = schema.safeParse(values);
    if (result.success) return {};
    const errors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join(".");
      if (!errors[key]) errors[key] = issue.message;
    }
    return errors as Partial<Record<keyof T, string>>;
  };
