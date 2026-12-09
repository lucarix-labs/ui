import { createContext, useContext, useMemo } from "react";
import { StyleSheet, View } from "react-native";
import type { ViewProps } from "react-native";
import { useTheme } from "../providers/theme-provider.js";
import { Button } from "./button.js";
import type { ButtonProps } from "./button.js";
import { useControllable } from "./primitives.js";

const AccordionContext = createContext<{
  values: string | readonly string[];
  toggle: (value: string) => void;
  disabled: boolean;
} | null>(null);
const ItemContext = createContext<{
  open: boolean;
  disabled: boolean;
  toggle: () => void;
} | null>(null);

function useItem() {
  const value = useContext(ItemContext);
  if (!value)
    throw new Error("Accordion parts must be used inside AccordionItem.");
  return value;
}

type SingleSelection = {
  type: "single";
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  collapsible?: boolean;
};
type MultipleSelection = {
  type: "multiple";
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: readonly string[]) => void;
  collapsible?: never;
};

export type AccordionProps = ViewProps & { disabled?: boolean } & (
    SingleSelection | MultipleSelection
  );

export function Accordion(props: AccordionProps) {
  const {
    type,
    value,
    defaultValue,
    onValueChange,
    collapsible,
    disabled = false,
    children,
    ...viewProps
  } = props;
  const [values, setValues] = useControllable<string | readonly string[]>(
    value,
    defaultValue ?? (type === "multiple" ? [] : ""),
    (next) => {
      if (type === "multiple" && typeof next !== "string")
        onValueChange?.(next);
      if (type === "single" && typeof next === "string") onValueChange?.(next);
    },
  );

  function toggle(item: string) {
    if (type === "multiple") {
      const selection = typeof values === "string" ? [] : values;
      setValues(
        selection.includes(item)
          ? selection.filter((candidate) => candidate !== item)
          : [...selection, item],
      );
    } else if (values !== item || collapsible) {
      setValues(values === item ? "" : item);
    }
  }

  return (
    <AccordionContext.Provider value={{ values, disabled, toggle }}>
      <View {...viewProps}>{children}</View>
    </AccordionContext.Provider>
  );
}

export interface AccordionItemProps extends ViewProps {
  value: string;
  disabled?: boolean;
}
export function AccordionItem({
  value,
  disabled = false,
  style,
  children,
  ...props
}: AccordionItemProps) {
  const parent = useContext(AccordionContext);
  const { theme } = useTheme();
  if (!parent) throw new Error("AccordionItem must be used inside Accordion.");
  const open =
    typeof parent.values === "string"
      ? parent.values === value
      : parent.values.includes(value);
  return (
    <ItemContext.Provider
      value={{
        open,
        disabled: disabled || parent.disabled,
        toggle: () => parent.toggle(value),
      }}
    >
      <View
        {...props}
        style={[
          {
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderColor: theme.colors.border,
          },
          style,
        ]}
      >
        {children}
      </View>
    </ItemContext.Provider>
  );
}

export type AccordionHeaderProps = ViewProps;
export function AccordionHeader(props: AccordionHeaderProps) {
  return <View {...props} />;
}

export type AccordionTriggerProps = ButtonProps;
export function AccordionTrigger({
  style,
  onPress,
  endIcon,
  disabled,
  ...props
}: AccordionTriggerProps) {
  const item = useItem();
  const { theme } = useTheme();
  return (
    <Button
      {...props}
      variant="ghost"
      tone="neutral"
      disabled={Boolean(disabled || item.disabled)}
      accessibilityState={{ ...props.accessibilityState, expanded: item.open }}
      onPress={(event) => {
        item.toggle();
        onPress?.(event);
      }}
      style={(state) => [
        { justifyContent: "space-between" },
        typeof style === "function" ? style(state) : style,
      ]}
      endIcon={
        endIcon ?? (
          <View
            style={{
              height: 7,
              width: 7,
              borderRightWidth: 2,
              borderBottomWidth: 2,
              borderColor: theme.colors.foregroundMuted,
              transform: [{ rotate: item.open ? "225deg" : "45deg" }],
            }}
          />
        )
      }
    />
  );
}

export interface AccordionContentProps extends ViewProps {
  forceMount?: boolean;
}

export function AccordionContent({
  forceMount,
  style,
  ...props
}: AccordionContentProps) {
  const { open } = useItem();
  const { theme } = useTheme();
  const visibility = useMemo(
    () => ({ display: open ? "flex" : "none" }) as const,
    [open],
  );
  if (!open && !forceMount) return null;
  return (
    <View
      {...props}
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? "auto" : "no-hide-descendants"}
      style={[
        {
          paddingHorizontal: theme.spacing.md,
          paddingBottom: theme.spacing.md,
        },
        style,
        visibility,
      ]}
    />
  );
}
