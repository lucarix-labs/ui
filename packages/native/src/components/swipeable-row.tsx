import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  Animated,
  Easing,
  I18nManager,
  PanResponder,
  StyleSheet,
  View,
} from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { useTheme } from "../providers/theme-provider.js";
import { Button } from "./button.js";
import { useControllable } from "./primitives.js";

export interface SwipeAction {
  label: string;
  onPress: () => void;
  tone?: "primary" | "neutral" | "danger";
}

export interface SwipeableRowProps {
  label: string;
  children: ReactNode;
  action: SwipeAction;
  actionWidth?: number;
  toggleLabel?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  direction?: "ltr" | "rtl";
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const styles = StyleSheet.create({
  clip: { overflow: "hidden" },
  behind: {
    position: "absolute",
    top: 0,
    bottom: 0,
    end: 0,
    justifyContent: "center",
  },
  foreground: { flexDirection: "row", alignItems: "center" },
  body: { flex: 1, minWidth: 0 },
  toggle: { flexShrink: 1, maxWidth: "40%" },
});

export function SwipeableRow({
  label,
  children,
  action,
  actionWidth = 104,
  toggleLabel = "Actions",
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  direction = I18nManager.isRTL ? "rtl" : "ltr",
  style,
  testID,
}: SwipeableRowProps) {
  const { theme } = useTheme();
  const [visible, setVisible] = useControllable(
    open,
    defaultOpen,
    onOpenChange,
  );
  const revealed = visible && !disabled;
  const width = Number.isFinite(actionWidth)
    ? Math.max(64, Math.min(160, actionWidth))
    : 104;
  const sign = direction === "rtl" ? 1 : -1;
  const [translate] = useState(
    () => new Animated.Value(revealed ? sign * width : 0),
  );
  const duration = theme.motion.duration.fast;
  const easing = theme.motion.easing.standard;

  const settle = useCallback(
    (next: boolean) => {
      const offset = next ? sign * width : 0;
      if (duration === 0) {
        translate.setValue(offset);
      } else {
        Animated.timing(translate, {
          toValue: offset,
          duration,
          easing: Easing.bezier(...easing),
          useNativeDriver: true,
        }).start();
      }
    },
    [duration, easing, sign, translate, width],
  );

  useEffect(() => {
    settle(revealed);
    return () => translate.stopAnimation();
  }, [revealed, settle, translate]);

  const swipe = useMemo(() => {
    const offset = (distance: number) =>
      Math.min(width, Math.max(0, (revealed ? width : 0) + sign * distance));

    return PanResponder.create({
      onMoveShouldSetPanResponderCapture: (
        _,
        { dx, dy, numberActiveTouches },
      ) =>
        !disabled &&
        numberActiveTouches === 1 &&
        Math.abs(dx) > 12 &&
        Math.abs(dx) > Math.abs(dy) * 1.4 &&
        (revealed || sign * dx > 0),
      onPanResponderGrant: () => translate.stopAnimation(),
      onPanResponderMove: (_, { dx }) => translate.setValue(sign * offset(dx)),
      onPanResponderRelease: (_, { dx }) => {
        const next = offset(dx) > width * 0.5;
        if (next === revealed || open !== undefined) settle(revealed);
        if (next !== revealed) setVisible(next);
      },
      onPanResponderTerminate: () => settle(revealed),
    });
  }, [disabled, open, revealed, setVisible, settle, sign, translate, width]);

  return (
    <View
      testID={testID}
      style={[style, styles.clip, { direction, borderRadius: theme.radii.md }]}
    >
      <View
        style={[
          styles.behind,
          {
            width,
            backgroundColor: theme.colors.surfaceMuted,
            paddingHorizontal: theme.spacing.xs,
          },
        ]}
        pointerEvents={revealed ? "auto" : "none"}
        accessibilityElementsHidden={!revealed}
        importantForAccessibility={revealed ? "auto" : "no-hide-descendants"}
      >
        <Button
          size="sm"
          tone={action.tone ?? "neutral"}
          accessibilityLabel={`${action.label}, ${label}`}
          disabled={!revealed}
          onPress={() => {
            setVisible(false);
            action.onPress();
          }}
        >
          {action.label}
        </Button>
      </View>
      <Animated.View
        {...swipe.panHandlers}
        style={[
          styles.foreground,
          {
            backgroundColor: theme.colors.surface,
            transform: [{ translateX: translate }],
          },
        ]}
      >
        <View style={styles.body}>{children}</View>
        <Button
          size="sm"
          variant="ghost"
          tone="neutral"
          disabled={disabled}
          style={styles.toggle}
          accessibilityLabel={`${toggleLabel}, ${label}`}
          accessibilityState={{ expanded: revealed }}
          onPress={() => setVisible(!revealed)}
        >
          {toggleLabel}
        </Button>
      </Animated.View>
    </View>
  );
}
