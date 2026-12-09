import { useRef, useState } from "react";
import type { ComponentRef, ReactNode } from "react";
import { Pressable, ScrollView, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { useTheme } from "../providers/theme-provider.js";
import { Button } from "./button.js";
import { Stack } from "./layout.js";
import { ModalSurface } from "./modal.js";
import type { ModalAnchor } from "./modal.js";
import { useControllable } from "./primitives.js";
import { Text } from "./typography.js";

interface OpenProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export interface TooltipProps extends OpenProps {
  label: string;
  message: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Tooltip({
  label,
  message,
  disabled,
  open,
  defaultOpen = false,
  onOpenChange,
  style,
}: TooltipProps) {
  const { theme } = useTheme();
  const [visible, setVisible] = useControllable(
    open,
    defaultOpen,
    onOpenChange,
  );
  return (
    <Stack gap="xs" style={style}>
      <Button
        variant="ghost"
        accessibilityHint={message}
        accessibilityState={{ expanded: visible }}
        {...(disabled === undefined ? {} : { disabled })}
        onPress={() => setVisible(!visible)}
      >
        {label}
      </Button>
      {visible && (
        <View
          style={{
            padding: theme.spacing.sm,
            borderRadius: theme.radii.md,
            backgroundColor: theme.colors.surfaceMuted,
          }}
        >
          <Text size="sm" accessibilityLiveRegion="polite">
            {message}
          </Text>
        </View>
      )}
    </Stack>
  );
}

export interface PopoverProps extends OpenProps {
  label: string;
  title?: string;
  closeLabel?: string;
  disabled?: boolean;
  direction?: "ltr" | "rtl";
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Popover({
  label,
  title = label,
  closeLabel = "Close",
  disabled,
  open,
  defaultOpen = false,
  onOpenChange,
  direction,
  children,
  style,
}: PopoverProps) {
  const trigger = useRef<ComponentRef<typeof Pressable> | null>(null);
  const [anchor, setAnchor] = useState<ModalAnchor>();
  const [visible, setVisible] = useControllable(
    open,
    defaultOpen,
    onOpenChange,
  );
  return (
    <View style={style}>
      <Button
        ref={trigger}
        variant="outline"
        accessibilityState={{ expanded: visible }}
        {...(disabled === undefined ? {} : { disabled })}
        onPress={() => {
          trigger.current?.measureInWindow((x, y, width, height) => {
            if (width > 0 && height > 0) setAnchor({ x, y, width, height });
          });
          setVisible(true);
        }}
      >
        {label}
      </Button>
      <ModalSurface
        open={visible}
        label={title}
        anchor={anchor}
        placement="anchor"
        direction={direction}
        onClose={() => setVisible(false)}
        returnFocus={trigger}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          style={{ flexShrink: 1 }}
        >
          <Stack gap="sm">
            {children}
            <Button variant="ghost" onPress={() => setVisible(false)}>
              {closeLabel}
            </Button>
          </Stack>
        </ScrollView>
      </ModalSurface>
    </View>
  );
}

export interface DropdownItem {
  value: string;
  label: string;
  disabled?: boolean;
}
export interface DropdownProps extends Omit<PopoverProps, "children"> {
  items: readonly DropdownItem[];
  onSelect: (value: string) => void;
}

export function Dropdown({
  items,
  onSelect,
  open,
  defaultOpen = false,
  onOpenChange,
  ...props
}: DropdownProps) {
  const [visible, setVisible] = useControllable(
    open,
    defaultOpen,
    onOpenChange,
  );
  return (
    <Popover {...props} open={visible} onOpenChange={setVisible}>
      {items.map((item) => (
        <Button
          key={item.value}
          variant="ghost"
          tone="neutral"
          {...(item.disabled === undefined ? {} : { disabled: item.disabled })}
          onPress={() => {
            setVisible(false);
            onSelect(item.value);
          }}
        >
          {item.label}
        </Button>
      ))}
    </Popover>
  );
}
