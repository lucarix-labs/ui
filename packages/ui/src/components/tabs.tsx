import * as Primitive from "@radix-ui/react-tabs";
import clsx from "clsx";
import { forwardRef } from "react";
import type { ComponentPropsWithoutRef, ElementRef } from "react";
import { useThemeScope } from "../providers/theme-provider.js";
import styles from "../styles/foundation.module.css";

export const Tabs = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.Root>,
  ComponentPropsWithoutRef<typeof Primitive.Root>
>(function Tabs({ dir, className, ...props }, ref) {
  const inheritedDirection = useThemeScope()?.dir;
  const direction = dir ?? inheritedDirection;
  return (
    <Primitive.Root
      {...props}
      ref={ref}
      {...(direction === "ltr" || direction === "rtl"
        ? { dir: direction }
        : {})}
      className={clsx(styles.tabs, className)}
    />
  );
});

export const TabsList = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.List>,
  ComponentPropsWithoutRef<typeof Primitive.List>
>(function TabsList({ className, ...props }, ref) {
  return (
    <Primitive.List
      {...props}
      ref={ref}
      className={clsx(styles.tabsList, className)}
    />
  );
});

export const TabsTrigger = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.Trigger>,
  ComponentPropsWithoutRef<typeof Primitive.Trigger>
>(function TabsTrigger({ className, ...props }, ref) {
  return (
    <Primitive.Trigger
      {...props}
      ref={ref}
      className={clsx(styles.tabsTrigger, className)}
    />
  );
});

export const TabsContent = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.Content>,
  ComponentPropsWithoutRef<typeof Primitive.Content>
>(function TabsContent({ className, ...props }, ref) {
  return (
    <Primitive.Content
      {...props}
      ref={ref}
      className={clsx(styles.tabsContent, className)}
    />
  );
});

export type {
  TabsProps,
  TabsListProps,
  TabsTriggerProps,
  TabsContentProps,
} from "@radix-ui/react-tabs";
