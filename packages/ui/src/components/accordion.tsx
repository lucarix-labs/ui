import * as Primitive from "@radix-ui/react-accordion";
import clsx from "clsx";
import { forwardRef } from "react";
import type { ComponentPropsWithoutRef, ElementRef } from "react";
import { useThemeScope } from "../providers/theme-provider.js";
import styles from "../styles/foundation.module.css";

export type AccordionProps = ComponentPropsWithoutRef<typeof Primitive.Root>;

export const Accordion = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.Root>,
  AccordionProps
>(function Accordion({ dir, className, ...props }, ref) {
  const inheritedDirection = useThemeScope()?.dir;
  const direction = dir ?? inheritedDirection;
  return (
    <Primitive.Root
      {...props}
      ref={ref}
      {...(direction === "ltr" || direction === "rtl"
        ? { dir: direction }
        : {})}
      className={clsx(styles.accordion, className)}
    />
  );
});

export const AccordionItem = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.Item>,
  ComponentPropsWithoutRef<typeof Primitive.Item>
>(function AccordionItem({ className, ...props }, ref) {
  return (
    <Primitive.Item
      {...props}
      ref={ref}
      className={clsx(styles.accordionItem, className)}
    />
  );
});

export const AccordionHeader = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.Header>,
  ComponentPropsWithoutRef<typeof Primitive.Header>
>(function AccordionHeader({ className, ...props }, ref) {
  return (
    <Primitive.Header
      {...props}
      ref={ref}
      className={clsx(styles.accordionHeader, className)}
    />
  );
});

export const AccordionTrigger = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.Trigger>,
  ComponentPropsWithoutRef<typeof Primitive.Trigger>
>(function AccordionTrigger({ className, ...props }, ref) {
  return (
    <Primitive.Trigger
      {...props}
      ref={ref}
      className={clsx(styles.accordionTrigger, className)}
    />
  );
});

export const AccordionContent = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.Content>,
  ComponentPropsWithoutRef<typeof Primitive.Content>
>(function AccordionContent({ className, ...props }, ref) {
  return (
    <Primitive.Content
      {...props}
      ref={ref}
      className={clsx(styles.accordionContent, className)}
    />
  );
});

export type {
  AccordionItemProps,
  AccordionHeaderProps,
  AccordionTriggerProps,
  AccordionContentProps,
} from "@radix-ui/react-accordion";
