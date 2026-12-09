import * as Primitive from "@radix-ui/react-toast";
import clsx from "clsx";
import { forwardRef } from "react";
import type { ComponentPropsWithoutRef, ElementRef } from "react";
import { useThemeScope } from "../providers/theme-provider.js";
import type { StatusTone } from "./types.js";
import styles from "../styles/foundation.module.css";

export type ToastProviderProps = ComponentPropsWithoutRef<
  typeof Primitive.Provider
>;

export function ToastProvider({
  swipeDirection,
  ...props
}: ToastProviderProps) {
  const direction = useThemeScope()?.dir;
  return (
    <Primitive.Provider
      {...props}
      swipeDirection={
        swipeDirection ?? (direction === "rtl" ? "left" : "right")
      }
    />
  );
}

export interface ToastProps extends ComponentPropsWithoutRef<
  typeof Primitive.Root
> {
  tone?: StatusTone;
}

export const Toast = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.Root>,
  ToastProps
>(function Toast({ tone = "neutral", className, ...props }, ref) {
  return (
    <Primitive.Root
      {...props}
      ref={ref}
      data-tone={tone}
      className={clsx(styles.statusTone, styles.toast, className)}
    />
  );
});

export const ToastViewport = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.Viewport>,
  ComponentPropsWithoutRef<typeof Primitive.Viewport>
>(function ToastViewport({ className, ...props }, ref) {
  return (
    <Primitive.Viewport
      {...props}
      ref={ref}
      className={clsx(styles.toastViewport, className)}
    />
  );
});

export const ToastTitle = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.Title>,
  ComponentPropsWithoutRef<typeof Primitive.Title>
>(function ToastTitle({ className, ...props }, ref) {
  return (
    <Primitive.Title
      {...props}
      ref={ref}
      className={clsx(styles.toastTitle, className)}
    />
  );
});

export const ToastDescription = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.Description>,
  ComponentPropsWithoutRef<typeof Primitive.Description>
>(function ToastDescription({ className, ...props }, ref) {
  return (
    <Primitive.Description
      {...props}
      ref={ref}
      className={clsx(styles.toastDescription, className)}
    />
  );
});

export const ToastAction = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.Action>,
  ComponentPropsWithoutRef<typeof Primitive.Action>
>(function ToastAction({ className, ...props }, ref) {
  return (
    <Primitive.Action
      {...props}
      ref={ref}
      className={clsx(styles.toastAction, className)}
    />
  );
});

export const ToastClose = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.Close>,
  ComponentPropsWithoutRef<typeof Primitive.Close>
>(function ToastClose({ className, ...props }, ref) {
  return (
    <Primitive.Close
      {...props}
      ref={ref}
      className={clsx(styles.toastAction, className)}
    />
  );
});

export type {
  ToastViewportProps,
  ToastTitleProps,
  ToastDescriptionProps,
  ToastActionProps,
  ToastCloseProps,
} from "@radix-ui/react-toast";
