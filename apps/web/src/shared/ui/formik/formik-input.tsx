import { useField } from "formik";
import { InputHTMLAttributes } from "react";
import { cn } from "@/utils/cn";
import { FormikFormField } from "./formik-form-field";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "name"> & {
  name: string;
  label: string;
};

export function FormikInput({ name, label, className, disabled, ...rest }: Props) {
  const [field, meta] = useField<string>(name);
  return (
    <FormikFormField label={label} htmlFor={name} error={meta.error} touched={meta.touched}>
      <input
        id={name}
        disabled={disabled}
        className={cn(
          "rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm",
          "focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand",
          "disabled:cursor-not-allowed disabled:bg-neutral-50",
          meta.touched && meta.error && "border-red-500 focus:border-red-500 focus:ring-red-500",
          className,
        )}
        {...field}
        {...rest}
      />
    </FormikFormField>
  );
}
