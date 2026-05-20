import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/utils/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

const variants: Record<Variant, string> = {
  primary: "bg-navy-130 text-cream-100 hover:bg-navy-130/90 focus-visible:ring-navy-130",
  secondary: "bg-salmon-90 text-navy-130 hover:bg-salmon-60 focus-visible:ring-salmon-110",
  ghost: "bg-transparent text-navy-130 hover:bg-navy-10 focus-visible:ring-navy-130",
  danger: "bg-white text-salmon-110 border border-salmon-110 hover:bg-salmon-10 focus-visible:ring-salmon-110",
};

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = "primary", className, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium",
        "transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-100",
        "disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        className,
      )}
      {...rest}
    />
  );
});
