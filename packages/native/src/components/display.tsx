import type { NativeComponent } from "./primitives.js";
import { forwardRef, useState } from "react";
import type { ComponentRef } from "react";
import { Image, StyleSheet, View } from "react-native";
import type { ViewProps } from "react-native";
import { useTheme } from "../providers/theme-provider.js";
import { shared, statusColors } from "./primitives.js";
import type { ControlSize, StatusTone } from "./primitives.js";
import { Text } from "./typography.js";

export interface CardProps extends ViewProps {
  variant?: "outlined" | "filled";
}

export const Card: NativeComponent<CardProps, typeof View> = forwardRef<
  ComponentRef<typeof View>,
  CardProps
>(function Card({ variant = "outlined", style, ...props }, ref) {
  const { theme } = useTheme();
  return (
    <View
      {...props}
      ref={ref}
      style={[
        shared.border,
        {
          minWidth: 0,
          padding: theme.spacing.xl,
          borderRadius: theme.radii.lg,
          borderColor:
            variant === "outlined" ? theme.colors.border : "transparent",
          backgroundColor:
            variant === "outlined"
              ? theme.colors.surface
              : theme.colors.surfaceMuted,
        },
        style,
      ]}
    />
  );
});

export interface BadgeProps extends ViewProps {
  tone?: StatusTone;
  variant?: "soft" | "solid" | "outline";
}

export const Badge: NativeComponent<BadgeProps, typeof View> = forwardRef<
  ComponentRef<typeof View>,
  BadgeProps
>(function Badge(
  { tone = "neutral", variant = "soft", style, children, ...props },
  ref,
) {
  const { theme } = useTheme();
  const { fill, label } = statusColors(theme, tone);
  return (
    <View
      {...props}
      ref={ref}
      style={[
        shared.border,
        {
          alignSelf: "flex-start",
          borderRadius: 999,
          paddingHorizontal: theme.spacing.sm,
          paddingVertical: 2,
          borderColor:
            variant === "outline" ? theme.colors.borderStrong : "transparent",
          backgroundColor:
            variant === "solid"
              ? fill
              : variant === "soft"
                ? theme.colors.surfaceMuted
                : "transparent",
        },
        style,
      ]}
    >
      <Text
        size="xs"
        style={{
          color: variant === "solid" ? label : fill,
          fontWeight: theme.typography.fontWeight.semibold,
        }}
      >
        {children}
      </Text>
    </View>
  );
});

const avatarSizes = { sm: 32, md: 40, lg: 52 };

export interface AvatarProps extends Omit<ViewProps, "children"> {
  name: string;
  src?: string;
  fallback?: string;
  decorative?: boolean;
  size?: ControlSize;
}

function AvatarImage({ uri }: { uri: string }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <Image
      source={{ uri }}
      accessible={false}
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      style={[
        StyleSheet.absoluteFill,
        { width: "100%", height: "100%", opacity: loaded ? 1 : 0 },
      ]}
    />
  );
}

function initials(name: string) {
  const words = name.trim().split(/\s+/);
  const first = Array.from(words[0] ?? "")[0] ?? "";
  const last =
    words.length > 1
      ? (Array.from(words[words.length - 1] ?? "")[0] ?? "")
      : "";
  return (first + last).toUpperCase() || "?";
}

export const Avatar: NativeComponent<AvatarProps, typeof View> = forwardRef<
  ComponentRef<typeof View>,
  AvatarProps
>(function Avatar(
  {
    name,
    src,
    fallback = initials(name),
    decorative = false,
    size = "md",
    style,
    ...props
  },
  ref,
) {
  const { theme } = useTheme();
  const dimension = avatarSizes[size];
  return (
    <View
      {...props}
      ref={ref}
      accessible={!decorative}
      accessibilityRole={decorative ? undefined : "image"}
      accessibilityLabel={decorative ? undefined : name}
      accessibilityElementsHidden={decorative}
      importantForAccessibility={decorative ? "no-hide-descendants" : "yes"}
      style={[
        shared.centered,
        {
          width: dimension,
          height: dimension,
          overflow: "hidden",
          borderRadius: dimension / 2,
          backgroundColor: theme.colors.surfaceMuted,
        },
        style,
      ]}
    >
      <Text
        accessible={false}
        size="sm"
        style={{ fontWeight: theme.typography.fontWeight.semibold }}
      >
        {fallback}
      </Text>
      {src ? <AvatarImage key={src} uri={src} /> : null}
    </View>
  );
});
