import { useField } from "formik";
import { TextareaHTMLAttributes } from "react";
import { cn } from "@/utils/cn";
import { FormikFormField } from "./formik-form-field";

type Props = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "name"> & {
  name: string;
  label: string;
};

export function FormikTextarea({ name, label, className, disabled, ...rest }: Props) {
  const [field, meta] = useField<string>(name);
  return (
    <FormikFormField label={label} htmlFor={name} error={meta.error} touched={meta.touched}>
      <textarea
        id={name}
        disabled={disabled}
        rows={3}
        className={cn(
          "rounded-md border border-ink-line bg-white px-3 py-2 text-sm",
          "focus:border-navy-130 focus:outline-none focus:ring-1 focus:ring-navy-130",
          "disabled:cursor-not-allowed disabled:bg-navy-10",
          meta.touched && meta.error && "border-salmon-110 focus:border-salmon-110 focus:ring-salmon-110",
          className,
        )}
        {...field}
        {...rest}
      />
    </FormikFormField>
  );
}
