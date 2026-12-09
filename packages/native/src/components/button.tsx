import type { NativeComponent } from "./primitives.js";
import { Children, forwardRef } from "react";
import type { ComponentRef, ReactNode } from "react";
import { Pressable, StyleSheet, Text as NativeText, View } from "react-native";
import type { PressableProps } from "react-native";
import { useTheme } from "../providers/theme-provider.js";
import { Spinner } from "./feedback.js";
import {
  controlHeight,
  controlSizes,
  shared,
  textStyle,
} from "./primitives.js";
import type { ControlSize } from "./primitives.js";

export interface ButtonProps extends Omit<PressableProps, "children"> {
  children: ReactNode;
  size?: ControlSize;
  variant?: "solid" | "outline" | "ghost";
  tone?: "primary" | "neutral" | "danger";
  loading?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
}

const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  caption: { flexShrink: 1, textAlign: "center" },
});

export const Button: NativeComponent<ButtonProps, typeof Pressable> =
  forwardRef<ComponentRef<typeof Pressable>, ButtonProps>(function Button(
    {
      size = "md",
      variant = "solid",
      tone = "primary",
      disabled,
      loading = false,
      startIcon,
      endIcon,
      style,
      children,
      accessibilityState,
      ...props
    },
    ref,
  ) {
    const { theme, density } = useTheme();
    const { colors } = theme;
    const solid = variant === "solid";
    const blocked = Boolean(disabled || loading);
    const fill = tone === "neutral" ? colors.foreground : colors[tone];
    const label =
      tone === "neutral"
        ? colors.surface
        : tone === "danger"
          ? colors.onDanger
          : colors.onPrimary;
    const ink = solid ? label : fill;
    const parts = Children.toArray(children);
    const textCaption =
      parts.length > 0 &&
      parts.every(
        (part) => typeof part === "string" || typeof part === "number",
      )
        ? parts.join("")
        : undefined;
    const padding = theme.spacing[controlSizes[size].padding];
    const caption = [
      textStyle(theme, controlSizes[size].text),
      styles.caption,
      {
        color: ink,
        fontWeight: theme.typography.fontWeight.semibold,
      },
    ];

    return (
      <Pressable
        {...props}
        ref={ref}
        accessibilityRole={props.accessibilityRole ?? "button"}
        accessibilityLabel={props.accessibilityLabel ?? textCaption}
        disabled={blocked}
        accessibilityState={{
          ...accessibilityState,
          disabled: blocked,
          busy: loading || accessibilityState?.busy === true,
        }}
        style={(state) => [
          styles.root,
          {
            minHeight: controlHeight(size, theme.density[density]),
            paddingHorizontal: padding,
            paddingVertical: theme.spacing.xs,
            gap: theme.spacing.sm,
            borderRadius: theme.radii.md,
            backgroundColor: solid
              ? fill
              : state.pressed
                ? colors.surfaceMuted
                : "transparent",
            borderColor:
              variant === "outline" ? colors.borderStrong : "transparent",
            opacity: blocked ? 0.55 : state.pressed && solid ? 0.8 : 1,
          },
          typeof style === "function" ? style(state) : style,
        ]}
      >
        {loading ? (
          <Spinner size="sm" color={ink} />
        ) : (
          startIcon != null && (
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              {startIcon}
            </View>
          )
        )}
        {textCaption !== undefined ? (
          <NativeText style={caption}>{textCaption}</NativeText>
        ) : (
          Children.map(children, (child) =>
            typeof child === "string" || typeof child === "number" ? (
              <NativeText style={caption}>{child}</NativeText>
            ) : (
              child
            ),
          )
        )}
        {endIcon != null && (
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            {endIcon}
          </View>
        )}
      </Pressable>
    );
  });

export interface IconButtonProps extends Omit<
  ButtonProps,
  "children" | "startIcon" | "endIcon" | "accessibilityLabel"
> {
  label: string;
  icon: ReactNode;
}

export const IconButton: NativeComponent<IconButtonProps, typeof Pressable> =
  forwardRef<ComponentRef<typeof Pressable>, IconButtonProps>(
    function IconButton(
      { label, icon, size = "md", loading = false, style, ...props },
      ref,
    ) {
      const { theme, density } = useTheme();
      return (
        <Button
          {...props}
          ref={ref}
          size={size}
          loading={loading}
          accessibilityLabel={label}
          style={(state) => [
            shared.centered,
            {
              minWidth: controlHeight(size, theme.density[density]),
              paddingHorizontal: 0,
            },
            typeof style === "function" ? style(state) : style,
          ]}
        >
          {loading ? null : (
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              {icon}
            </View>
          )}
        </Button>
      );
    },
  );
