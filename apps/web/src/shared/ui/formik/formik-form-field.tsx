import { ReactNode } from "react";
import { cn } from "@/utils/cn";

type Props = {
  label: string;
  error?: string;
  touched?: boolean;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
};

export function FormikFormField({ label, error, touched, htmlFor, children, className }: Props) {
  const showError = Boolean(touched && error);
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium text-neutral-700">
        {label}
      </label>
      {children}
      {showError && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
