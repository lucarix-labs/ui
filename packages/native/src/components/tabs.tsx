import { createContext, useContext, useMemo } from "react";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import type { ViewProps } from "react-native";
import { useTheme } from "../providers/theme-provider.js";
import { Button } from "./button.js";
import type { ButtonProps } from "./button.js";
import { useControllable } from "./primitives.js";

const TabsContext = createContext<{
  current: string;
  select: (value: string) => void;
  orientation: "horizontal" | "vertical";
} | null>(null);

function useTabs() {
  const context = useContext(TabsContext);
  if (!context) throw new Error("Tab parts must be used inside Tabs.");
  return context;
}

export interface TabsProps extends ViewProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: "horizontal" | "vertical";
}

const styles = StyleSheet.create({
  vertical: { flexDirection: "row", alignItems: "flex-start" },
  tab: { borderRadius: 0, borderBottomWidth: 2 },
  panel: { flexShrink: 1, minWidth: 0, flexGrow: 1 },
});

export function Tabs({
  value,
  defaultValue = "",
  onValueChange,
  orientation = "horizontal",
  style,
  children,
  ...props
}: TabsProps) {
  const { theme } = useTheme();
  const [current, select] = useControllable(value, defaultValue, onValueChange);
  const context = useMemo(
    () => ({ current, select, orientation }),
    [current, select, orientation],
  );
  return (
    <TabsContext.Provider value={context}>
      <View
        {...props}
        style={[
          orientation === "vertical" && styles.vertical,
          { gap: theme.spacing.sm },
          style,
        ]}
      >
        {children}
      </View>
    </TabsContext.Provider>
  );
}

export type TabsListProps = ViewProps;
export function TabsList({ style, ...props }: TabsListProps) {
  const { theme } = useTheme();
  const { orientation } = useTabs();
  return (
    <View
      {...props}
      role="tablist"
      style={[
        {
          flexDirection: orientation === "vertical" ? "column" : "row",
          flexWrap: "wrap",
          gap: theme.spacing.xs,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
        },
        style,
      ]}
    />
  );
}

export interface TabsTriggerProps extends ButtonProps {
  value: string;
}

export function TabsTrigger({
  value,
  style,
  onPress,
  ...props
}: TabsTriggerProps) {
  const { current, select } = useTabs();
  const { theme } = useTheme();
  const selected = current === value;
  return (
    <Button
      {...props}
      variant="ghost"
      tone={selected ? "primary" : "neutral"}
      accessibilityRole="tab"
      accessibilityState={{ ...props.accessibilityState, selected }}
      onPress={(event) => {
        select(value);
        onPress?.(event);
      }}
      style={(state) => [
        styles.tab,
        { borderBottomColor: selected ? theme.colors.primary : "transparent" },
        typeof style === "function" ? style(state) : style,
      ]}
    />
  );
}

export interface TabsContentProps extends ViewProps {
  value: string;
  forceMount?: boolean;
  children?: ReactNode;
}

export function TabsContent({
  value,
  forceMount,
  style,
  ...props
}: TabsContentProps) {
  const { current } = useTabs();
  const { theme } = useTheme();
  const selected = current === value;
  if (!selected && !forceMount) return null;
  return (
    <View
      {...props}
      role="tabpanel"
      accessibilityElementsHidden={!selected}
      importantForAccessibility={selected ? "auto" : "no-hide-descendants"}
      style={[
        styles.panel,
        { paddingVertical: theme.spacing.sm },
        style,
        !selected && { display: "none" },
      ]}
    />
  );
}
