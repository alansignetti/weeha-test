import { ButtonHTMLAttributes, forwardRef } from "react";
import { Button } from "./button";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  isLoading?: boolean;
  variant?: "primary" | "secondary" | "ghost";
};

export const LoadingButton = forwardRef<HTMLButtonElement, Props>(
  ({ isLoading, disabled, children, ...rest }, ref) => (
    <Button ref={ref} disabled={disabled || isLoading} {...rest}>
      {isLoading ? "Working…" : children}
    </Button>
  ),
);

LoadingButton.displayName = "LoadingButton";
