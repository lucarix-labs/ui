import type { ReactNode } from "react";
import { Pressable, RefreshControl, StyleSheet, View } from "react-native";
import type {
  PressableProps,
  RefreshControlProps,
  ViewProps,
} from "react-native";
import { useTheme } from "../providers/theme-provider.js";
import {
  BottomSheet,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetTrigger,
  DialogDescription,
} from "./dialog.js";
import type { BottomSheetProps } from "./dialog.js";
import { Stack } from "./layout.js";
import { Text } from "./typography.js";

export interface ListItemProps extends ViewProps {
  title: string;
  description?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  onPress?: NonNullable<PressableProps["onPress"]>;
  disabled?: boolean;
}

const styles = StyleSheet.create({
  listItem: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  copy: { flex: 1, minWidth: 0 },
  accessory: { flexShrink: 1, maxWidth: "35%" },
});

export function ListItem({
  title,
  description,
  leading,
  trailing,
  onPress,
  disabled = false,
  style,
  accessibilityLabel,
  accessibilityState,
  ...props
}: ListItemProps) {
  const { theme } = useTheme();
  const spacing = {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderBottomColor: theme.colors.border,
    gap: theme.spacing.sm,
  };
  const children = (
    <>
      {leading != null && <View style={styles.accessory}>{leading}</View>}
      <View style={styles.copy}>
        <Text style={{ fontWeight: theme.typography.fontWeight.semibold }}>
          {title}
        </Text>
        {description && (
          <Text tone="muted" size="sm">
            {description}
          </Text>
        )}
      </View>
      {trailing != null && <View style={styles.accessory}>{trailing}</View>}
    </>
  );
  if (!onPress)
    return (
      <View
        {...props}
        {...(accessibilityLabel === undefined ? {} : { accessibilityLabel })}
        accessibilityState={accessibilityState}
        style={[styles.listItem, spacing, style]}
      >
        {children}
      </View>
    );

  return (
    <Pressable
      {...props}
      accessibilityRole={props.accessibilityRole ?? "button"}
      accessibilityLabel={
        accessibilityLabel ?? (description ? `${title}, ${description}` : title)
      }
      accessibilityState={{ ...accessibilityState, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.listItem,
        spacing,
        pressed && { backgroundColor: theme.colors.surfaceMuted },
        disabled && { opacity: 0.55 },
        style,
      ]}
    >
      {children}
    </Pressable>
  );
}

export type PullToRefreshProps = RefreshControlProps;

export function PullToRefresh({
  onRefresh,
  refreshing,
  ...props
}: PullToRefreshProps) {
  const { theme } = useTheme();
  return (
    <RefreshControl
      colors={[theme.colors.primary]}
      progressBackgroundColor={theme.colors.surface}
      tintColor={theme.colors.primary}
      {...props}
      refreshing={refreshing}
      onRefresh={() => {
        if (!refreshing) onRefresh?.();
      }}
    />
  );
}

export interface ActionSheetItem {
  id: string;
  label: string;
  disabled?: boolean;
  destructive?: boolean;
}

export interface ActionSheetProps extends Omit<BottomSheetProps, "children"> {
  title: string;
  triggerLabel?: string;
  description?: string;
  cancelLabel?: string;
  items: readonly ActionSheetItem[];
  onSelect: (id: string) => void;
}

export function ActionSheet({
  title,
  triggerLabel,
  description,
  cancelLabel = "Cancel",
  items,
  onSelect,
  ...props
}: ActionSheetProps) {
  return (
    <BottomSheet {...props}>
      {triggerLabel && (
        <BottomSheetTrigger variant="outline">
          {triggerLabel}
        </BottomSheetTrigger>
      )}
      <BottomSheetContent label={title}>
        <Stack gap="sm">
          {description && <DialogDescription>{description}</DialogDescription>}
          {items.map((item) => (
            <BottomSheetClose
              key={item.id}
              variant="ghost"
              tone={item.destructive ? "danger" : "neutral"}
              disabled={item.disabled === true}
              onPress={() => onSelect(item.id)}
            >
              {item.label}
            </BottomSheetClose>
          ))}
          <BottomSheetClose variant="outline" tone="neutral">
            {cancelLabel}
          </BottomSheetClose>
        </Stack>
      </BottomSheetContent>
    </BottomSheet>
  );
}
