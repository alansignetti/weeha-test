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
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {showError && <p className="text-xs text-salmon-110">{error}</p>}
    </div>
  );
}
