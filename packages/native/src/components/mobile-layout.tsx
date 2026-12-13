import type { ReactNode } from "react";
import {
  I18nManager,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import type {
  KeyboardAvoidingViewProps,
  ScrollViewProps,
  StyleProp,
  ViewProps,
  ViewStyle,
} from "react-native";
import { useTheme } from "../providers/theme-provider.js";
import { ModalInsets } from "../providers/modal-insets.js";
import { Heading, Text } from "./typography.js";

export interface AppBarProps extends ViewProps {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
}

const styles = StyleSheet.create({
  appBar: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  heading: { flexGrow: 1, flexShrink: 1, flexBasis: 112, minWidth: 0 },
  accessory: { flexShrink: 1, maxWidth: "100%" },
  fill: { flex: 1 },
});

export function AppBar({
  title,
  subtitle,
  leading,
  trailing,
  style,
  ...props
}: AppBarProps) {
  const { theme } = useTheme();
  return (
    <View
      {...props}
      style={[
        styles.appBar,
        {
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
          gap: theme.spacing.sm,
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors.border,
        },
        style,
      ]}
    >
      {leading != null && <View style={styles.accessory}>{leading}</View>}
      <View style={styles.heading}>
        <Heading size="lg">{title}</Heading>
        {subtitle && (
          <Text tone="muted" size="sm">
            {subtitle}
          </Text>
        )}
      </View>
      {trailing != null && <View style={styles.accessory}>{trailing}</View>}
    </View>
  );
}

export interface SafeAreaInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface SafeAreaProps extends ViewProps {
  insets: SafeAreaInsets;
  edges?: readonly (keyof SafeAreaInsets)[];
  direction?: "ltr" | "rtl";
}

const allEdges = ["top", "right", "bottom", "left"] as const;

export function SafeArea({
  insets,
  edges = allEdges,
  direction = I18nManager.isRTL ? "rtl" : "ltr",
  style,
  ...props
}: SafeAreaProps) {
  function padding(edge: keyof SafeAreaInsets) {
    return edges.includes(edge) && Number.isFinite(insets[edge])
      ? Math.max(0, insets[edge])
      : 0;
  }

  const rtl = direction === "rtl";
  return (
    <ModalInsets.Provider value={insets}>
      <View
        {...props}
        style={[
          style,
          {
            direction,
            paddingTop: padding("top"),
            paddingBottom: padding("bottom"),
            paddingStart: padding(rtl ? "right" : "left"),
            paddingEnd: padding(rtl ? "left" : "right"),
          },
        ]}
      />
    </ModalInsets.Provider>
  );
}

export interface KeyboardAwareContainerProps extends Omit<
  ScrollViewProps,
  "automaticallyAdjustKeyboardInsets"
> {
  behavior?: NonNullable<KeyboardAvoidingViewProps["behavior"]>;
  enabled?: boolean;
  keyboardVerticalOffset?: number;
  containerStyle?: StyleProp<ViewStyle>;
}

export function KeyboardAwareContainer({
  behavior = Platform.OS === "ios" ? "padding" : "height",
  enabled = true,
  keyboardVerticalOffset = 0,
  containerStyle,
  style,
  keyboardShouldPersistTaps = "handled",
  keyboardDismissMode = "on-drag",
  ...props
}: KeyboardAwareContainerProps) {
  return (
    <KeyboardAvoidingView
      style={[styles.fill, containerStyle]}
      behavior={behavior}
      enabled={enabled}
      keyboardVerticalOffset={keyboardVerticalOffset}
    >
      <ScrollView
        {...props}
        style={[styles.fill, style]}
        automaticallyAdjustKeyboardInsets={false}
        keyboardShouldPersistTaps={keyboardShouldPersistTaps}
        keyboardDismissMode={keyboardDismissMode}
      />
    </KeyboardAvoidingView>
  );
}
