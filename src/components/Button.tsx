import type { ButtonHTMLAttributes, ReactNode } from "react";
import "./button.css";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "quiet" | "danger";
  size?: "xs" | "sm" | "md" | "lg";
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  /** Preview only: render a state without interaction (Gloo's stage). */
  previewState?: "hover" | "focus" | "disabled" | "loading";
};

/** Gloo's own Button. Contract: contracts/button.contract.json. */
export function Button({ variant = "secondary", size = "md", leadingIcon, trailingIcon, previewState, children, className, ...rest }: ButtonProps) {
  const iconOnly = children === undefined || children === null;
  return (
    <button type="button" {...rest} className={["g-btn", className].filter(Boolean).join(" ")}
      data-variant={variant} data-size={size} data-state={previewState} data-icon-only={iconOnly || undefined}
      disabled={rest.disabled || previewState === "disabled"}>
      {previewState === "loading" && <span className="g-btn-spin" aria-hidden />}
      {leadingIcon && <span className="g-btn-icon" aria-hidden>{leadingIcon}</span>}
      {!iconOnly && <span className="g-btn-label">{children}</span>}
      {trailingIcon && <span className="g-btn-icon" aria-hidden>{trailingIcon}</span>}
    </button>
  );
}
