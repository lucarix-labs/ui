import * as Primitive from "@radix-ui/react-navigation-menu";
import clsx from "clsx";
import { forwardRef } from "react";
import type { ComponentPropsWithoutRef, ElementRef } from "react";
import { useThemeScope } from "../providers/theme-provider.js";
import styles from "../styles/extended.module.css";

export {
  Item as NavigationMenuItem,
  Link as NavigationMenuLink,
} from "@radix-ui/react-navigation-menu";
export type {
  NavigationMenuItemProps,
  NavigationMenuLinkProps,
} from "@radix-ui/react-navigation-menu";

export type NavigationMenuProps = ComponentPropsWithoutRef<
  typeof Primitive.Root
>;
export const NavigationMenu = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.Root>,
  NavigationMenuProps
>(function NavigationMenu({ className, dir, ...props }, ref) {
  const scope = useThemeScope();
  const direction = dir ?? (scope?.dir === "auto" ? undefined : scope?.dir);
  return (
    <Primitive.Root
      {...props}
      ref={ref}
      className={clsx(styles.navMenu, className)}
      {...(direction === undefined ? {} : { dir: direction })}
    />
  );
});

export type NavigationMenuListProps = ComponentPropsWithoutRef<
  typeof Primitive.List
>;
export const NavigationMenuList = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.List>,
  NavigationMenuListProps
>(function NavigationMenuList({ className, ...props }, ref) {
  return (
    <Primitive.List
      {...props}
      ref={ref}
      className={clsx(styles.navList, className)}
    />
  );
});

export type NavigationMenuTriggerProps = ComponentPropsWithoutRef<
  typeof Primitive.Trigger
>;
export const NavigationMenuTrigger = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.Trigger>,
  NavigationMenuTriggerProps
>(function NavigationMenuTrigger({ className, ...props }, ref) {
  return (
    <Primitive.Trigger
      {...props}
      ref={ref}
      className={clsx(styles.navTrigger, className)}
    />
  );
});

export type NavigationMenuContentProps = ComponentPropsWithoutRef<
  typeof Primitive.Content
>;
export const NavigationMenuContent = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.Content>,
  NavigationMenuContentProps
>(function NavigationMenuContent({ className, ...props }, ref) {
  return (
    <Primitive.Content
      {...props}
      ref={ref}
      className={clsx(styles.layer, styles.navContent, className)}
    />
  );
});
