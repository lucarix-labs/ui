import { useCallback, useState } from "react";
import type {
  ComponentRef,
  ElementType,
  ForwardRefExoticComponent,
  PropsWithoutRef,
  RefAttributes,
} from "react";
import { StyleSheet } from "react-native";
import type { Theme } from "@lucarix/tokens";

export type ControlSize = "sm" | "md" | "lg";
export type StatusTone = "neutral" | "success" | "warning" | "danger" | "info";
export type TextSize = keyof Theme["typography"]["fontSize"];
export type NativeComponent<
  Props,
  Host extends ElementType,
> = ForwardRefExoticComponent<
  PropsWithoutRef<Props> & RefAttributes<ComponentRef<Host>>
>;

export const controlSizes = {
  sm: { height: 44, padding: "sm", text: "sm" },
  md: { height: 48, padding: "md", text: "md" },
  lg: { height: 56, padding: "lg", text: "lg" },
} as const;

export function controlHeight(size: ControlSize, density: number) {
  return Math.max(44, Math.round(controlSizes[size].height * density));
}

export function textStyle(
  theme: Theme,
  size: TextSize,
  role: "body" | "heading" = "body",
) {
  return {
    color: theme.colors.foreground,
    fontFamily: theme.typography.fontFamily[role] ?? undefined,
    fontSize: theme.typography.fontSize[size],
    lineHeight: theme.typography.lineHeight[size],
  };
}

const onTone = {
  success: "onSuccess",
  warning: "onWarning",
  danger: "onDanger",
  info: "onInfo",
} as const;

export function statusColors(theme: Theme, tone: StatusTone) {
  return tone === "neutral"
    ? { fill: theme.colors.foregroundMuted, label: theme.colors.surface }
    : { fill: theme.colors[tone], label: theme.colors[onTone[tone]] };
}

export function useControllable<T>(
  value: T | undefined,
  initial: T,
  onChange?: (next: T) => void,
) {
  const [local, setLocal] = useState(initial);
  const controlled = value !== undefined;
  const set = useCallback(
    (next: T) => {
      if (!controlled) setLocal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [controlled ? value : local, set] as const;
}

export const shared = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  centered: { alignItems: "center", justifyContent: "center" },
  border: { borderWidth: StyleSheet.hairlineWidth },
  disabled: { opacity: 0.55 },
});
