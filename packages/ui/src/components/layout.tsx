import clsx from "clsx";
import { forwardRef } from "react";
import type { ComponentPropsWithoutRef } from "react";
import type { Theme } from "@lucarix/tokens";
import styles from "../styles/foundation.module.css";

export interface StackProps extends ComponentPropsWithoutRef<"div"> {
  direction?: "column" | "row";
  align?: "start" | "center" | "end" | "stretch" | "baseline";
  justify?: "start" | "center" | "end" | "between";
  gap?: keyof Theme["spacing"];
  wrap?: boolean;
}

export const Stack = /* @__PURE__ */ forwardRef<HTMLDivElement, StackProps>(
  function Stack(
    {
      direction = "column",
      align,
      justify,
      gap = "md",
      wrap,
      className,
      style,
      ...props
    },
    ref,
  ) {
    return (
      <div
        {...props}
        ref={ref}
        className={clsx(styles.stack, className)}
        style={{
          flexDirection: direction,
          flexWrap: wrap ? "wrap" : undefined,
          alignItems: align,
          justifyContent: justify === "between" ? "space-between" : justify,
          gap: `var(--lucarix-spacing-${gap})`,
          ...style,
        }}
      />
    );
  },
);

export interface ContainerProps extends ComponentPropsWithoutRef<"div"> {
  size?: keyof Theme["breakpoints"] | "fluid";
}

export const Container = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  ContainerProps
>(function Container({ size = "lg", className, style, ...props }, ref) {
  return (
    <div
      {...props}
      ref={ref}
      className={clsx(styles.container, className)}
      style={{
        maxInlineSize:
          size === "fluid" ? undefined : `var(--lucarix-breakpoint-${size})`,
        ...style,
      }}
    />
  );
});

export interface DividerProps extends Omit<
  ComponentPropsWithoutRef<"div">,
  "role" | "aria-orientation"
> {
  orientation?: "horizontal" | "vertical";
  decorative?: boolean;
}

export const Divider = /* @__PURE__ */ forwardRef<HTMLDivElement, DividerProps>(
  function Divider(
    { orientation = "horizontal", decorative = true, className, ...props },
    ref,
  ) {
    return (
      <div
        {...props}
        ref={ref}
        role={decorative ? "none" : "separator"}
        aria-hidden={decorative || undefined}
        aria-orientation={decorative ? undefined : orientation}
        data-orientation={orientation}
        className={clsx(styles.divider, className)}
      />
    );
  },
);
