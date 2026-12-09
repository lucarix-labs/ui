import clsx from "clsx";
import { createElement, forwardRef } from "react";
import type { HTMLAttributes } from "react";
import type { Theme } from "@lucarix/tokens";
import styles from "../styles/foundation.module.css";

type TextSize = keyof Theme["typography"]["fontSize"];

export interface TextProps extends HTMLAttributes<HTMLElement> {
  as?: "p" | "span" | "div" | "small" | "strong" | "em";
  size?: TextSize;
  tone?: "default" | "muted";
}

const headingSizes = {
  h1: "4xl",
  h2: "3xl",
  h3: "2xl",
  h4: "xl",
  h5: "lg",
  h6: "md",
} as const satisfies Record<string, TextSize>;

export interface HeadingProps extends HTMLAttributes<HTMLElement> {
  as?: keyof typeof headingSizes;
  size?: TextSize;
}

function typeStyle(size: TextSize) {
  return {
    fontSize: `var(--lucarix-font-size-${size})`,
    lineHeight: `var(--lucarix-line-height-${size})`,
  };
}

export const Text = /* @__PURE__ */ forwardRef<HTMLElement, TextProps>(
  function Text(
    { as = "p", size = "md", tone = "default", className, style, ...props },
    ref,
  ) {
    return createElement(as, {
      ...props,
      ref,
      className: clsx(styles.text, className),
      "data-tone": tone,
      style: { ...typeStyle(size), ...style },
    });
  },
);

export const Heading = /* @__PURE__ */ forwardRef<HTMLElement, HeadingProps>(
  function Heading(
    { as = "h2", size = headingSizes[as], className, style, ...props },
    ref,
  ) {
    return createElement(as, {
      ...props,
      ref,
      className: clsx(styles.heading, className),
      style: { ...typeStyle(size), ...style },
    });
  },
);
