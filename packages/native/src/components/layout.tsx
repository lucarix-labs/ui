import type { NativeComponent } from "./primitives.js";
import { forwardRef } from "react";
import type { ComponentRef } from "react";
import { StyleSheet, View } from "react-native";
import type { ViewProps, ViewStyle } from "react-native";
import type { Theme } from "@lucarix/tokens";
import { useTheme } from "../providers/theme-provider.js";

export interface StackProps extends ViewProps {
  direction?: "column" | "row";
  align?: "start" | "center" | "end" | "stretch" | "baseline";
  justify?: "start" | "center" | "end" | "between";
  gap?: keyof Theme["spacing"];
  wrap?: boolean;
}

const alignment = {
  start: "flex-start",
  end: "flex-end",
  center: "center",
  stretch: "stretch",
  baseline: "baseline",
} as const;
const justification = {
  start: "flex-start",
  end: "flex-end",
  center: "center",
  between: "space-between",
} as const;

export const Stack: NativeComponent<StackProps, typeof View> = forwardRef<
  ComponentRef<typeof View>,
  StackProps
>(function Stack(
  {
    direction = "column",
    align = "stretch",
    justify = "start",
    gap = "md",
    wrap,
    style,
    ...props
  },
  ref,
) {
  const { theme } = useTheme();
  return (
    <View
      {...props}
      ref={ref}
      style={[
        {
          flexDirection: direction,
          flexWrap: wrap ? "wrap" : "nowrap",
          alignItems: alignment[align],
          justifyContent: justification[justify],
          gap: theme.spacing[gap],
          minWidth: 0,
        },
        style,
      ]}
    />
  );
});

export interface ContainerProps extends ViewProps {
  size?: keyof Theme["breakpoints"] | "fluid";
}

export const Container: NativeComponent<ContainerProps, typeof View> =
  forwardRef<ComponentRef<typeof View>, ContainerProps>(function Container(
    { size = "lg", style, ...props },
    ref,
  ) {
    const { theme } = useTheme();
    return (
      <View
        {...props}
        ref={ref}
        style={[
          {
            alignSelf: "center",
            width: "100%",
            maxWidth: size === "fluid" ? undefined : theme.breakpoints[size],
            paddingHorizontal: theme.spacing.lg,
          },
          style,
        ]}
      />
    );
  });

export interface DividerProps extends Omit<ViewProps, "children"> {
  orientation?: "horizontal" | "vertical";
  decorative?: boolean;
}

const dividerStyles = StyleSheet.create({
  horizontal: { height: StyleSheet.hairlineWidth, alignSelf: "stretch" },
  vertical: {
    width: StyleSheet.hairlineWidth,
    minHeight: 16,
    alignSelf: "stretch",
  },
} satisfies Record<NonNullable<DividerProps["orientation"]>, ViewStyle>);

export const Divider: NativeComponent<DividerProps, typeof View> = forwardRef<
  ComponentRef<typeof View>,
  DividerProps
>(function Divider(
  { orientation = "horizontal", decorative = true, style, ...props },
  ref,
) {
  const { theme } = useTheme();
  return (
    <View
      {...props}
      ref={ref}
      accessible={!decorative}
      role={decorative ? "none" : "separator"}
      importantForAccessibility={decorative ? "no-hide-descendants" : "yes"}
      style={[
        dividerStyles[orientation],
        { backgroundColor: theme.colors.border },
        style,
      ]}
    />
  );
});
