import { useField } from "formik";
import { SelectHTMLAttributes } from "react";
import { cn } from "@/utils/cn";
import { FormikFormField } from "./formik-form-field";

type Option = { value: string; label: string; disabled?: boolean };

type Props = Omit<SelectHTMLAttributes<HTMLSelectElement>, "name"> & {
  name: string;
  label: string;
  options: Option[];
  placeholder?: string;
};

export function FormikSelect({ name, label, options, placeholder, className, disabled, ...rest }: Props) {
  const [field, meta] = useField<string>(name);
  return (
    <FormikFormField label={label} htmlFor={name} error={meta.error} touched={meta.touched}>
      <select
        id={name}
        disabled={disabled}
        className={cn(
          "rounded-md border border-ink-line bg-white px-3 py-2 text-sm",
          "focus:border-navy-130 focus:outline-none focus:ring-1 focus:ring-navy-130",
          "disabled:cursor-not-allowed disabled:bg-navy-10",
          meta.touched && meta.error && "border-salmon-110 focus:border-salmon-110 focus:ring-salmon-110",
          className,
        )}
        {...field}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
    </FormikFormField>
  );
}
