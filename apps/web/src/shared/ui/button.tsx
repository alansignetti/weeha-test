import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/utils/cn";

type Variant = "primary" | "secondary" | "ghost";

const variantClass: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-700 disabled:opacity-50",
  secondary: "bg-white text-neutral-900 border border-neutral-200 hover:bg-neutral-50 disabled:opacity-50",
  ghost: "text-neutral-700 hover:bg-neutral-100 disabled:opacity-50",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant };

export const Button = forwardRef<HTMLButtonElement, Props>(
  ({ className, variant = "primary", type = "button", ...rest }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-medium transition",
        variantClass[variant],
        className,
      )}
      {...rest}
    />
  ),
);

Button.displayName = "Button";
