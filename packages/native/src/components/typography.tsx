import type { NativeComponent } from "./primitives.js";
import { forwardRef } from "react";
import type { ComponentRef } from "react";
import { Text as NativeText } from "react-native";
import type { TextProps as NativeTextProps } from "react-native";
import { useTheme } from "../providers/theme-provider.js";
import { textStyle } from "./primitives.js";
import type { TextSize } from "./primitives.js";

export interface TextProps extends NativeTextProps {
  size?: TextSize;
  tone?: "default" | "muted";
}

export const Text: NativeComponent<TextProps, typeof NativeText> = forwardRef<
  ComponentRef<typeof NativeText>,
  TextProps
>(function Text({ size = "md", tone = "default", style, ...props }, ref) {
  const { theme } = useTheme();
  return (
    <NativeText
      {...props}
      ref={ref}
      style={[
        textStyle(theme, size),
        tone === "muted" && { color: theme.colors.foregroundMuted },
        style,
      ]}
    />
  );
});

export interface HeadingProps extends NativeTextProps {
  size?: TextSize;
}

export const Heading: NativeComponent<HeadingProps, typeof NativeText> =
  forwardRef<ComponentRef<typeof NativeText>, HeadingProps>(function Heading(
    { size = "2xl", style, ...props },
    ref,
  ) {
    const { theme } = useTheme();
    return (
      <NativeText
        accessibilityRole="header"
        {...props}
        ref={ref}
        style={[
          textStyle(theme, size, "heading"),
          { fontWeight: theme.typography.fontWeight.semibold },
          style,
        ]}
      />
    );
  });

export interface LabelProps extends TextProps {
  required?: boolean;
}

export const Label: NativeComponent<LabelProps, typeof NativeText> = forwardRef<
  ComponentRef<typeof NativeText>,
  LabelProps
>(function Label(
  { required, children, accessibilityLabel, style, ...props },
  ref,
) {
  const { theme } = useTheme();
  const name =
    accessibilityLabel ??
    (required && typeof children === "string"
      ? `${children}, required`
      : undefined);
  return (
    <Text
      {...props}
      ref={ref}
      accessibilityLabel={name}
      size={props.size ?? "sm"}
      style={[{ fontWeight: theme.typography.fontWeight.medium }, style]}
    >
      {children}
      {required && (
        <NativeText accessible={false} style={{ color: theme.colors.danger }}>
          {" "}
          *
        </NativeText>
      )}
    </Text>
  );
});
