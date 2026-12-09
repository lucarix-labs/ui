import clsx from "clsx";
import { forwardRef, useCallback, useState } from "react";
import type { ComponentPropsWithoutRef } from "react";
import type { ControlSizeProps, StatusTone } from "./types.js";
import styles from "../styles/foundation.module.css";

export interface CardProps extends ComponentPropsWithoutRef<"div"> {
  variant?: "outlined" | "filled";
}

export const Card = /* @__PURE__ */ forwardRef<HTMLDivElement, CardProps>(
  function Card({ variant = "outlined", className, ...props }, ref) {
    return (
      <div
        {...props}
        ref={ref}
        data-variant={variant}
        className={clsx(styles.card, className)}
      />
    );
  },
);

export interface BadgeProps extends ComponentPropsWithoutRef<"span"> {
  tone?: StatusTone;
  variant?: "soft" | "solid" | "outline";
}

export const Badge = /* @__PURE__ */ forwardRef<HTMLSpanElement, BadgeProps>(
  function Badge(
    { tone = "neutral", variant = "soft", className, ...props },
    ref,
  ) {
    return (
      <span
        {...props}
        ref={ref}
        data-tone={tone}
        data-variant={variant}
        className={clsx(styles.statusTone, styles.badge, className)}
      />
    );
  },
);

export interface AvatarProps
  extends Omit<ComponentPropsWithoutRef<"span">, "children">, ControlSizeProps {
  name: string;
  src?: string;
  fallback?: string;
  decorative?: boolean;
}

function AvatarImage({ src }: { src: string }) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    "loading",
  );
  const readImage = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth > 0) setStatus("loaded");
  }, []);
  if (status === "error") return null;

  return (
    <img
      ref={readImage}
      alt=""
      aria-hidden="true"
      src={src}
      data-loaded={status === "loaded"}
      onLoad={() => setStatus("loaded")}
      onError={() => setStatus("error")}
      className={styles.avatarImage}
    />
  );
}

function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = Array.from(words[0] ?? "")[0] ?? "";
  const last =
    words.length > 1
      ? (Array.from(words[words.length - 1] ?? "")[0] ?? "")
      : "";
  return (first + last).toUpperCase() || "?";
}

export const Avatar = /* @__PURE__ */ forwardRef<HTMLSpanElement, AvatarProps>(
  function Avatar(
    {
      name,
      src,
      fallback = initials(name),
      decorative,
      size = "md",
      className,
      ...props
    },
    ref,
  ) {
    return (
      <span
        {...props}
        ref={ref}
        role={decorative ? undefined : "img"}
        aria-label={decorative ? undefined : name}
        aria-hidden={decorative || undefined}
        data-size={size}
        className={clsx(styles.avatar, className)}
      >
        <span aria-hidden="true">{fallback}</span>
        {src && <AvatarImage key={src} src={src} />}
      </span>
    );
  },
);
