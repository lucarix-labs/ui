import { createContext, useContext, useMemo, useRef } from "react";
import type { ComponentRef, ReactNode, RefObject } from "react";
import { Pressable, ScrollView } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { Button } from "./button.js";
import type { ButtonProps } from "./button.js";
import { ModalSurface } from "./modal.js";
import type { ModalPlacement } from "./modal.js";
import { useControllable } from "./primitives.js";
import { Text } from "./typography.js";
import type { TextProps } from "./typography.js";

type Target = ComponentRef<typeof Pressable>;
const DialogContext = createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
  trigger: RefObject<Target | null>;
} | null>(null);

function useDialog() {
  const context = useContext(DialogContext);
  if (!context) throw new Error("Dialog parts must be used inside Dialog.");
  return context;
}

export interface DialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

export function Dialog({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
}: DialogProps) {
  const [visible, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const trigger = useRef<Target | null>(null);
  const value = useMemo(
    () => ({ open: visible, setOpen, trigger }),
    [visible, setOpen],
  );
  return (
    <DialogContext.Provider value={value}>{children}</DialogContext.Provider>
  );
}

export type DialogTriggerProps = ButtonProps;
export type DialogCloseProps = ButtonProps;

export function DialogTrigger({ onPress, ...props }: DialogTriggerProps) {
  const { open, setOpen, trigger } = useDialog();
  return (
    <Button
      {...props}
      ref={trigger}
      accessibilityState={{ ...props.accessibilityState, expanded: open }}
      onPress={(event) => {
        onPress?.(event);
        setOpen(true);
      }}
    />
  );
}

export function DialogClose({ onPress, ...props }: DialogCloseProps) {
  const { setOpen } = useDialog();
  return (
    <Button
      {...props}
      onPress={(event) => {
        onPress?.(event);
        setOpen(false);
      }}
    />
  );
}

export interface DialogContentProps {
  label: string;
  children?: ReactNode;
  dismissOnBackdropPress?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

function DialogPanel({
  label,
  children,
  dismissOnBackdropPress = true,
  style,
  testID,
  placement = "center",
  direction,
}: DialogContentProps & {
  placement?: ModalPlacement;
  direction?: "ltr" | "rtl";
}) {
  const { open, setOpen, trigger } = useDialog();
  return (
    <ModalSurface
      open={open}
      label={label}
      returnFocus={trigger}
      onClose={() => setOpen(false)}
      dismissOnBackdropPress={dismissOnBackdropPress}
      placement={placement}
      direction={direction}
      style={style}
      testID={testID}
    >
      <ScrollView keyboardShouldPersistTaps="handled" style={{ flexShrink: 1 }}>
        {children}
      </ScrollView>
    </ModalSurface>
  );
}

export function DialogContent(props: DialogContentProps) {
  return <DialogPanel {...props} />;
}

export type DrawerProps = DialogProps;
export type BottomSheetProps = DialogProps;
export {
  Dialog as Drawer,
  DialogTrigger as DrawerTrigger,
  DialogClose as DrawerClose,
  Dialog as BottomSheet,
  DialogTrigger as BottomSheetTrigger,
  DialogClose as BottomSheetClose,
};

export interface DrawerContentProps extends DialogContentProps {
  side?: "start" | "end";
  direction?: "ltr" | "rtl";
}

export function DrawerContent({ side = "end", ...props }: DrawerContentProps) {
  return <DialogPanel {...props} placement={side} />;
}

export type BottomSheetContentProps = DialogContentProps;
export function BottomSheetContent(props: BottomSheetContentProps) {
  return <DialogPanel {...props} placement="bottom" />;
}

export type DialogDescriptionProps = TextProps;
export function DialogDescription(props: DialogDescriptionProps) {
  return <Text tone="muted" {...props} />;
}
