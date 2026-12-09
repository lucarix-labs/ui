import clsx from "clsx";
import { forwardRef } from "react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Spinner } from "./feedback.js";
import type { ControlSizeProps } from "./types.js";
import styles from "../styles/foundation.module.css";

export interface ButtonProps
  extends ComponentPropsWithoutRef<"button">, ControlSizeProps {
  variant?: "solid" | "outline" | "ghost";
  tone?: "primary" | "neutral" | "danger";
  loading?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
}

export const Button = /* @__PURE__ */ forwardRef<
  HTMLButtonElement,
  ButtonProps
>(function Button(
  {
    type = "button",
    size = "md",
    variant = "solid",
    tone = "primary",
    loading = false,
    disabled,
    startIcon,
    endIcon,
    className,
    children,
    "aria-busy": busy,
    ...props
  },
  ref,
) {
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || busy}
      data-size={size}
      data-variant={variant}
      data-tone={tone}
      className={clsx(styles.button, className)}
    >
      {loading ? (
        <Spinner size="sm" />
      ) : startIcon == null ? null : (
        <span aria-hidden="true" className={styles.icon}>
          {startIcon}
        </span>
      )}
      {children}
      {endIcon != null && (
        <span aria-hidden="true" className={styles.icon}>
          {endIcon}
        </span>
      )}
    </button>
  );
});

export interface IconButtonProps extends Omit<
  ButtonProps,
  "children" | "startIcon" | "endIcon" | "aria-label"
> {
  icon: ReactNode;
  label: string;
}

export const IconButton = /* @__PURE__ */ forwardRef<
  HTMLButtonElement,
  IconButtonProps
>(function IconButton(
  { icon, label, className, loading = false, ...props },
  ref,
) {
  return (
    <Button
      {...props}
      ref={ref}
      aria-label={label}
      loading={loading}
      className={clsx(styles.iconButton, className)}
    >
      {!loading && (
        <span aria-hidden="true" className={styles.icon}>
          {icon}
        </span>
      )}
    </Button>
  );
});
