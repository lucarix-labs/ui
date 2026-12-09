import clsx from "clsx";
import { forwardRef } from "react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { ControlSizeProps, StatusTone } from "./types.js";
import styles from "../styles/foundation.module.css";

export interface SpinnerProps
  extends ComponentPropsWithoutRef<"span">, ControlSizeProps {
  label?: string;
}

export const Spinner = /* @__PURE__ */ forwardRef<
  HTMLSpanElement,
  SpinnerProps
>(function Spinner({ label, size = "md", className, ...props }, ref) {
  return (
    <span
      {...props}
      ref={ref}
      role={label ? "status" : undefined}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      data-size={size}
      className={clsx(styles.spinner, className)}
    />
  );
});

export interface SkeletonProps extends Omit<
  ComponentPropsWithoutRef<"span">,
  "children"
> {
  shape?: "rounded" | "circle";
}

export const Skeleton = /* @__PURE__ */ forwardRef<
  HTMLSpanElement,
  SkeletonProps
>(function Skeleton({ shape = "rounded", className, ...props }, ref) {
  return (
    <span
      {...props}
      ref={ref}
      aria-hidden="true"
      data-shape={shape}
      className={clsx(styles.skeleton, className)}
    />
  );
});

export interface ProgressProps
  extends
    Omit<ComponentPropsWithoutRef<"div">, "children" | "role">,
    ControlSizeProps {
  label: string;
  value?: number;
  max?: number;
}

export const Progress = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  ProgressProps
>(function Progress(
  { label, value, max = 100, size = "md", className, ...props },
  ref,
) {
  const upperBound = Number.isFinite(max) && max > 0 ? max : 100;
  const current =
    value !== undefined && Number.isFinite(value)
      ? Math.min(upperBound, Math.max(0, value))
      : undefined;

  return (
    <div
      {...props}
      ref={ref}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={upperBound}
      aria-valuenow={current}
      data-indeterminate={current === undefined || undefined}
      data-size={size}
      className={clsx(styles.progress, className)}
    >
      <span
        className={styles.progressFill}
        style={
          current === undefined
            ? undefined
            : { inlineSize: `${(current / upperBound) * 100}%` }
        }
      />
    </div>
  );
});

export interface AlertProps extends ComponentPropsWithoutRef<"div"> {
  tone?: StatusTone;
  heading?: ReactNode;
  live?: "polite" | "assertive";
}

export const Alert = /* @__PURE__ */ forwardRef<HTMLDivElement, AlertProps>(
  function Alert(
    { tone = "info", heading, live, role, className, children, ...props },
    ref,
  ) {
    const liveRole =
      live === "assertive" ? "alert" : live === "polite" ? "status" : undefined;
    return (
      <div
        {...props}
        ref={ref}
        role={role ?? liveRole}
        data-tone={tone}
        className={clsx(styles.statusTone, styles.alert, className)}
      >
        {heading != null && (
          <div className={styles.alertHeading}>{heading}</div>
        )}
        {children}
      </div>
    );
  },
);
