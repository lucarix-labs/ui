import type { NativeComponent } from "./primitives.js";
import { forwardRef } from "react";
import type { ComponentRef, ReactNode } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import type { ColorValue, ViewProps } from "react-native";
import { useTheme } from "../providers/theme-provider.js";
import { statusColors } from "./primitives.js";
import type { ControlSize, StatusTone } from "./primitives.js";
import { Label } from "./typography.js";

const spinnerSizes = { sm: 14, md: 20, lg: 28 };
const progressSizes = { sm: 5, md: 8, lg: 12 };

export interface SpinnerProps extends ViewProps {
  label?: string;
  color?: ColorValue;
  size?: ControlSize;
}

export const Spinner: NativeComponent<SpinnerProps, typeof View> = forwardRef<
  ComponentRef<typeof View>,
  SpinnerProps
>(function Spinner({ label, color, size = "md", style, ...props }, ref) {
  const { theme, reducedMotion } = useTheme();
  const dimension = spinnerSizes[size];
  const ink = color ?? theme.colors.foreground;
  return (
    <View
      {...props}
      ref={ref}
      accessible={Boolean(label)}
      accessibilityRole={label ? "progressbar" : undefined}
      accessibilityLabel={label}
      accessibilityElementsHidden={!label}
      importantForAccessibility={label ? "yes" : "no-hide-descendants"}
      style={[
        { alignSelf: "flex-start", width: dimension, height: dimension },
        style,
      ]}
    >
      {reducedMotion ? (
        <View
          style={{
            flex: 1,
            borderWidth: 2,
            borderRadius: dimension / 2,
            borderColor: ink,
            borderStartColor: "transparent",
          }}
        />
      ) : (
        <ActivityIndicator accessible={false} color={ink} size={dimension} />
      )}
    </View>
  );
});

export interface SkeletonProps extends Omit<ViewProps, "children"> {
  shape?: "rounded" | "circle";
}

export const Skeleton: NativeComponent<SkeletonProps, typeof View> = forwardRef<
  ComponentRef<typeof View>,
  SkeletonProps
>(function Skeleton({ shape = "rounded", style, ...props }, ref) {
  const { theme } = useTheme();
  const circle = shape === "circle";
  return (
    <View
      {...props}
      ref={ref}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          height: circle ? theme.spacing["2xl"] : theme.spacing.lg,
          width: circle ? theme.spacing["2xl"] : "100%",
          borderRadius: circle ? 999 : theme.radii.sm,
          backgroundColor: theme.colors.border,
        },
        style,
      ]}
    />
  );
});

export interface ProgressProps extends Omit<ViewProps, "children"> {
  label: string;
  value?: number;
  max?: number;
  size?: ControlSize;
}

export const Progress: NativeComponent<ProgressProps, typeof View> = forwardRef<
  ComponentRef<typeof View>,
  ProgressProps
>(function Progress(
  { label, value, max = 100, size = "md", style, ...props },
  ref,
) {
  const { theme } = useTheme();
  const bound = Number.isFinite(max) && max > 0 ? max : 100;
  const current =
    value !== undefined && Number.isFinite(value)
      ? Math.min(bound, Math.max(0, value))
      : undefined;
  const width =
    current === undefined ? "38%" : (`${(current / bound) * 100}%` as const);
  return (
    <View
      {...props}
      ref={ref}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={
        current === undefined ? {} : { min: 0, max: bound, now: current }
      }
      accessibilityState={{
        ...props.accessibilityState,
        busy: current === undefined,
      }}
      style={[
        {
          height: progressSizes[size],
          overflow: "hidden",
          borderRadius: 999,
          backgroundColor: theme.colors.surfaceMuted,
          borderColor: theme.colors.border,
          borderWidth: StyleSheet.hairlineWidth,
        },
        style,
      ]}
    >
      <View
        style={{
          width,
          height: "100%",
          borderRadius: 999,
          backgroundColor: theme.colors.primary,
        }}
      />
    </View>
  );
});

export interface AlertProps extends ViewProps {
  tone?: StatusTone;
  heading?: ReactNode;
  live?: "polite" | "assertive";
}

export const Alert: NativeComponent<AlertProps, typeof View> = forwardRef<
  ComponentRef<typeof View>,
  AlertProps
>(function Alert(
  { tone = "info", heading, live, style, children, ...props },
  ref,
) {
  const { theme } = useTheme();
  const { fill } = statusColors(theme, tone);
  return (
    <View
      {...props}
      ref={ref}
      accessibilityRole={
        props.accessibilityRole ?? (live === "assertive" ? "alert" : undefined)
      }
      accessibilityLiveRegion={live ?? props.accessibilityLiveRegion}
      style={[
        {
          gap: theme.spacing.xs,
          padding: theme.spacing.md,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: fill,
          borderRadius: theme.radii.lg,
          backgroundColor: theme.colors.surfaceMuted,
        },
        style,
      ]}
    >
      {heading != null && <Label style={{ color: fill }}>{heading}</Label>}
      {children}
    </View>
  );
});
