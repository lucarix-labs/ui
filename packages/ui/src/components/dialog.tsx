import * as Primitive from "@radix-ui/react-dialog";
import clsx from "clsx";
import { forwardRef } from "react";
import type { ComponentPropsWithoutRef, ElementRef } from "react";
import { useThemeScope } from "../providers/theme-provider.js";
import styles from "../styles/foundation.module.css";

export {
  Root as Dialog,
  Trigger as DialogTrigger,
  Close as DialogClose,
} from "@radix-ui/react-dialog";
export type {
  DialogProps,
  DialogTriggerProps,
  DialogCloseProps,
} from "@radix-ui/react-dialog";

export interface DialogContentProps extends Omit<
  ComponentPropsWithoutRef<typeof Primitive.Content>,
  "forceMount"
> {
  container?: ComponentPropsWithoutRef<typeof Primitive.Portal>["container"];
}

export const DialogContent = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.Content>,
  DialogContentProps
>(function DialogContent({ container, className, ...props }, ref) {
  const scope = useThemeScope();

  return (
    <Primitive.Portal {...(container === undefined ? {} : { container })}>
      <div dir={scope?.dir} style={scope?.style}>
        <Primitive.Overlay className={styles.dialogOverlay} />
        <Primitive.Content
          {...props}
          ref={ref}
          className={clsx(styles.dialogContent, className)}
        />
      </div>
    </Primitive.Portal>
  );
});

export const DialogTitle = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.Title>,
  ComponentPropsWithoutRef<typeof Primitive.Title>
>(function DialogTitle({ className, ...props }, ref) {
  return (
    <Primitive.Title
      {...props}
      ref={ref}
      className={clsx(styles.dialogTitle, className)}
    />
  );
});

export const DialogDescription = /* @__PURE__ */ forwardRef<
  ElementRef<typeof Primitive.Description>,
  ComponentPropsWithoutRef<typeof Primitive.Description>
>(function DialogDescription({ className, ...props }, ref) {
  return (
    <Primitive.Description
      {...props}
      ref={ref}
      className={clsx(styles.dialogDescription, className)}
    />
  );
});

export type {
  DialogTitleProps,
  DialogDescriptionProps,
} from "@radix-ui/react-dialog";
