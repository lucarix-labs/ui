import { createContext, useContext, useEffect, useEffectEvent } from "react";
import type { ReactNode } from "react";
import { AccessibilityInfo, Platform, StyleSheet, View } from "react-native";
import type { ViewProps } from "react-native";
import { useTheme } from "../providers/theme-provider.js";
import { Button } from "./button.js";
import type { ButtonProps } from "./button.js";
import { statusColors, useControllable } from "./primitives.js";
import type { StatusTone } from "./primitives.js";
import { Text } from "./typography.js";
import type { TextProps } from "./typography.js";

const DurationContext = createContext(5000);
const CloseContext = createContext<(() => void) | null>(null);

export interface ToastProviderProps {
  duration?: number;
  children?: ReactNode;
}

export function ToastProvider({
  duration = 5000,
  children,
}: ToastProviderProps) {
  return (
    <DurationContext.Provider value={duration}>
      {children}
    </DurationContext.Provider>
  );
}

export type ToastViewportProps = ViewProps;

export function ToastViewport({ style, ...props }: ToastViewportProps) {
  const { theme } = useTheme();
  return (
    <View
      {...props}
      pointerEvents="box-none"
      style={[
        {
          position: "absolute",
          zIndex: 30,
          bottom: theme.spacing.lg,
          start: theme.spacing.lg,
          end: theme.spacing.lg,
          alignItems: "flex-end",
          gap: theme.spacing.sm,
        },
        style,
      ]}
    />
  );
}

export interface ToastProps extends ViewProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  tone?: StatusTone;
  duration?: number;
  announcement?: string;
}

export function Toast({
  open,
  defaultOpen = true,
  onOpenChange,
  tone = "neutral",
  duration,
  announcement,
  style,
  children,
  ...props
}: ToastProps) {
  const { theme } = useTheme();
  const providerDuration = useContext(DurationContext);
  const timeout = duration ?? providerDuration;
  const [visible, setVisible] = useControllable(
    open,
    defaultOpen,
    onOpenChange,
  );
  const expire = useEffectEvent(() => setVisible(false));
  const { fill } = statusColors(theme, tone);

  useEffect(() => {
    if (visible && announcement && Platform.OS === "ios") {
      AccessibilityInfo.announceForAccessibility(announcement);
    }
  }, [visible, announcement]);

  useEffect(() => {
    if (!visible || !Number.isFinite(timeout) || timeout <= 0) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = (delay: number) => {
      if (active) timer = setTimeout(expire, Math.max(timeout, delay));
    };
    if (Platform.OS === "android") {
      void AccessibilityInfo.getRecommendedTimeoutMillis(timeout).then(
        start,
        () => start(timeout),
      );
    } else {
      start(timeout);
    }
    return () => {
      active = false;
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [visible, timeout]);

  if (!visible) return null;
  return (
    <CloseContext.Provider value={() => setVisible(false)}>
      <View
        {...props}
        accessibilityLiveRegion={props.accessibilityLiveRegion ?? "polite"}
        style={[
          {
            width: "100%",
            maxWidth: 400,
            gap: theme.spacing.xs,
            padding: theme.spacing.md,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: fill,
            borderRadius: theme.radii.lg,
            backgroundColor: theme.colors.surface,
          },
          style,
        ]}
      >
        {children}
      </View>
    </CloseContext.Provider>
  );
}

export type ToastTitleProps = TextProps;
export type ToastDescriptionProps = TextProps;

export function ToastTitle({ style, ...props }: ToastTitleProps) {
  const { theme } = useTheme();
  return (
    <Text
      {...props}
      style={[{ fontWeight: theme.typography.fontWeight.semibold }, style]}
    />
  );
}

export function ToastDescription(props: ToastDescriptionProps) {
  return <Text size="sm" tone="muted" {...props} />;
}

export interface ToastActionProps extends ButtonProps {
  altText?: string;
}

export function ToastAction({ altText, onPress, ...props }: ToastActionProps) {
  const close = useContext(CloseContext);
  return (
    <Button
      {...props}
      accessibilityLabel={altText ?? props.accessibilityLabel}
      variant="ghost"
      size="sm"
      onPress={(event) => {
        onPress?.(event);
        close?.();
      }}
    />
  );
}

export type ToastCloseProps = ButtonProps;
export function ToastClose(props: ToastCloseProps) {
  return <ToastAction {...props} />;
}
