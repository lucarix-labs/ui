import * as DropdownPrimitive from "@radix-ui/react-dropdown-menu";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import clsx from "clsx";
import { forwardRef } from "react";
import type { ComponentPropsWithoutRef, ElementRef } from "react";
import { useThemeScope } from "../providers/theme-provider.js";
import { DialogContent } from "./dialog.js";
import type { DialogContentProps } from "./dialog.js";
import styles from "../styles/extended.module.css";

export {
  Root as Popover,
  Trigger as PopoverTrigger,
  Close as PopoverClose,
} from "@radix-ui/react-popover";
export type {
  PopoverProps,
  PopoverTriggerProps,
  PopoverCloseProps,
} from "@radix-ui/react-popover";
export {
  Provider as TooltipProvider,
  Root as Tooltip,
  Trigger as TooltipTrigger,
} from "@radix-ui/react-tooltip";
export type {
  TooltipProviderProps,
  TooltipProps,
  TooltipTriggerProps,
} from "@radix-ui/react-tooltip";
export {
  Trigger as DropdownTrigger,
  Group as DropdownGroup,
} from "@radix-ui/react-dropdown-menu";
export type {
  DropdownMenuProps as DropdownProps,
  DropdownMenuTriggerProps as DropdownTriggerProps,
} from "@radix-ui/react-dropdown-menu";

export interface PopoverContentProps extends Omit<
  PopoverPrimitive.PopoverContentProps,
  "forceMount"
> {
  container?: PopoverPrimitive.PopoverPortalProps["container"];
}

export const PopoverContent = /* @__PURE__ */ forwardRef<
  ElementRef<typeof PopoverPrimitive.Content>,
  PopoverContentProps
>(function PopoverContent(
  { container, className, sideOffset = 8, ...props },
  ref,
) {
  const scope = useThemeScope();
  return (
    <PopoverPrimitive.Portal
      {...(container === undefined ? {} : { container })}
    >
      <div dir={scope?.dir} style={scope?.style}>
        <PopoverPrimitive.Content
          {...props}
          ref={ref}
          sideOffset={sideOffset}
          className={clsx(styles.layer, styles.popover, className)}
        />
      </div>
    </PopoverPrimitive.Portal>
  );
});

export interface TooltipContentProps extends Omit<
  TooltipPrimitive.TooltipContentProps,
  "forceMount"
> {
  container?: TooltipPrimitive.TooltipPortalProps["container"];
}

export const TooltipContent = /* @__PURE__ */ forwardRef<
  ElementRef<typeof TooltipPrimitive.Content>,
  TooltipContentProps
>(function TooltipContent(
  { container, className, sideOffset = 6, ...props },
  ref,
) {
  const scope = useThemeScope();
  return (
    <TooltipPrimitive.Portal
      {...(container === undefined ? {} : { container })}
    >
      <div dir={scope?.dir} style={scope?.style}>
        <TooltipPrimitive.Content
          {...props}
          ref={ref}
          sideOffset={sideOffset}
          className={clsx(styles.tooltip, className)}
        />
      </div>
    </TooltipPrimitive.Portal>
  );
});

export function Dropdown({
  dir,
  ...props
}: DropdownPrimitive.DropdownMenuProps) {
  const scope = useThemeScope();
  const direction = dir ?? (scope?.dir === "auto" ? undefined : scope?.dir);
  return (
    <DropdownPrimitive.Root
      {...props}
      {...(direction === undefined ? {} : { dir: direction })}
    />
  );
}

export interface DropdownContentProps extends Omit<
  DropdownPrimitive.DropdownMenuContentProps,
  "forceMount"
> {
  container?: DropdownPrimitive.DropdownMenuPortalProps["container"];
}

export const DropdownContent = /* @__PURE__ */ forwardRef<
  ElementRef<typeof DropdownPrimitive.Content>,
  DropdownContentProps
>(function DropdownContent(
  { className, container, sideOffset = 6, ...props },
  ref,
) {
  const scope = useThemeScope();
  return (
    <DropdownPrimitive.Portal
      {...(container === undefined ? {} : { container })}
    >
      <div dir={scope?.dir} style={scope?.style}>
        <DropdownPrimitive.Content
          {...props}
          ref={ref}
          sideOffset={sideOffset}
          className={clsx(styles.layer, styles.dropdown, className)}
        />
      </div>
    </DropdownPrimitive.Portal>
  );
});

export type DropdownItemProps = ComponentPropsWithoutRef<
  typeof DropdownPrimitive.Item
>;
export const DropdownItem = /* @__PURE__ */ forwardRef<
  ElementRef<typeof DropdownPrimitive.Item>,
  DropdownItemProps
>(function DropdownItem({ className, ...props }, ref) {
  return (
    <DropdownPrimitive.Item
      {...props}
      ref={ref}
      className={clsx(styles.menuItem, className)}
    />
  );
});

export type DropdownSeparatorProps = ComponentPropsWithoutRef<
  typeof DropdownPrimitive.Separator
>;
export const DropdownSeparator = /* @__PURE__ */ forwardRef<
  ElementRef<typeof DropdownPrimitive.Separator>,
  DropdownSeparatorProps
>(function DropdownSeparator({ className, ...props }, ref) {
  return (
    <DropdownPrimitive.Separator
      {...props}
      ref={ref}
      className={clsx(styles.menuSeparator, className)}
    />
  );
});

export {
  Dialog as Drawer,
  DialogTrigger as DrawerTrigger,
  DialogClose as DrawerClose,
  DialogTitle as DrawerTitle,
  DialogDescription as DrawerDescription,
  Dialog as BottomSheet,
  DialogTrigger as BottomSheetTrigger,
  DialogClose as BottomSheetClose,
  DialogTitle as BottomSheetTitle,
  DialogDescription as BottomSheetDescription,
} from "./dialog.js";
export type {
  DialogProps as DrawerProps,
  DialogProps as BottomSheetProps,
} from "./dialog.js";

export interface DrawerContentProps extends DialogContentProps {
  side?: "start" | "end";
}
export const DrawerContent = /* @__PURE__ */ forwardRef<
  ElementRef<typeof DialogContent>,
  DrawerContentProps
>(function DrawerContent({ side = "end", className, ...props }, ref) {
  return (
    <DialogContent
      {...props}
      ref={ref}
      data-edge={side}
      className={clsx(styles.sheet, className)}
    />
  );
});

export type BottomSheetContentProps = DialogContentProps;
export const BottomSheetContent = /* @__PURE__ */ forwardRef<
  ElementRef<typeof DialogContent>,
  BottomSheetContentProps
>(function BottomSheetContent({ className, ...props }, ref) {
  return (
    <DialogContent
      {...props}
      ref={ref}
      data-edge="bottom"
      className={clsx(styles.sheet, className)}
    />
  );
});
