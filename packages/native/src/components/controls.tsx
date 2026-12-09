import type { NativeComponent } from "./primitives.js";
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ComponentRef, ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch as NativeSwitch,
  TextInput,
  View,
} from "react-native";
import type {
  PressableProps,
  SwitchProps as NativeSwitchProps,
  TextInputProps,
  ViewProps,
} from "react-native";
import { useTheme } from "../providers/theme-provider.js";
import { ModalSurface } from "./modal.js";
import {
  controlHeight,
  controlSizes,
  shared,
  textStyle,
  useControllable,
} from "./primitives.js";
import type { ControlSize } from "./primitives.js";
import { Text } from "./typography.js";

export interface InputProps extends TextInputProps {
  size?: ControlSize;
  invalid?: boolean;
}

const styles = StyleSheet.create({
  field: { width: "100%", borderWidth: 1 },
  choice: { flexDirection: "row", alignItems: "center", borderWidth: 1 },
  choiceMark: {
    width: 22,
    height: 22,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  tick: {
    width: 6,
    height: 11,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    transform: [{ rotate: "42deg" }],
    marginTop: -3,
  },
  dot: { width: 10, height: 10, borderRadius: 99 },
  grow: { flexShrink: 1 },
  option: { minHeight: 44, justifyContent: "center" },
  chooser: { flexShrink: 1 },
});

export const Input: NativeComponent<InputProps, typeof TextInput> = forwardRef<
  ComponentRef<typeof TextInput>,
  InputProps
>(function Input(
  { size = "md", invalid, editable = true, style, onFocus, onBlur, ...props },
  ref,
) {
  const { theme, density } = useTheme();
  const [focused, setFocused] = useState(false);
  const padding = theme.spacing[controlSizes[size].padding];
  return (
    <TextInput
      {...props}
      ref={ref}
      editable={editable}
      placeholderTextColor={
        props.placeholderTextColor ?? theme.colors.foregroundMuted
      }
      selectionColor={props.selectionColor ?? theme.colors.primary}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      accessibilityState={{
        ...props.accessibilityState,
        disabled: !editable || Boolean(props.accessibilityState?.disabled),
      }}
      style={[
        styles.field,
        textStyle(theme, controlSizes[size].text),
        {
          minHeight: controlHeight(size, theme.density[density]),
          paddingHorizontal: padding,
          paddingVertical: theme.spacing.sm,
          borderRadius: theme.radii.md,
          borderWidth: focused ? 2 : 1,
          borderColor: invalid
            ? theme.colors.danger
            : focused
              ? theme.colors.focusRing
              : theme.colors.borderStrong,
          backgroundColor: editable
            ? theme.colors.surface
            : theme.colors.surfaceMuted,
        },
        style,
      ]}
    />
  );
});

export interface TextareaProps extends Omit<InputProps, "multiline"> {
  rows?: number;
}

export const Textarea: NativeComponent<TextareaProps, typeof TextInput> =
  forwardRef<ComponentRef<typeof TextInput>, TextareaProps>(function Textarea(
    { rows = 3, size = "md", style, ...props },
    ref,
  ) {
    const { theme } = useTheme();
    return (
      <Input
        {...props}
        ref={ref}
        size={size}
        multiline
        textAlignVertical="top"
        style={[
          {
            minHeight:
              Math.max(1, rows) *
                theme.typography.lineHeight[controlSizes[size].text] +
              theme.spacing.lg,
          },
          style,
        ]}
      />
    );
  });

interface ChoiceProps extends Omit<PressableProps, "children"> {
  label?: string;
  size?: ControlSize;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

interface ChoiceViewProps extends Omit<
  ChoiceProps,
  "checked" | "defaultChecked" | "onCheckedChange"
> {
  radio?: boolean;
  selected: boolean;
  changeSelection: () => void;
}

const ChoiceView = forwardRef<ComponentRef<typeof Pressable>, ChoiceViewProps>(
  function ChoiceView(
    {
      label,
      size = "md",
      radio,
      selected,
      changeSelection,
      disabled,
      style,
      onPress,
      ...props
    },
    ref,
  ) {
    const { theme, density } = useTheme();
    const { colors } = theme;
    return (
      <Pressable
        {...props}
        ref={ref}
        disabled={disabled ?? false}
        accessible
        accessibilityRole={radio ? "radio" : "checkbox"}
        accessibilityLabel={props.accessibilityLabel ?? label}
        accessibilityState={{
          ...props.accessibilityState,
          checked: selected,
          disabled: Boolean(disabled),
        }}
        onPress={(event) => {
          changeSelection();
          onPress?.(event);
        }}
        style={(state) => [
          styles.choice,
          {
            alignSelf: "flex-start",
            minHeight: controlHeight(size, theme.density[density]),
            minWidth: 44,
            justifyContent: label ? "flex-start" : "center",
            borderColor: "transparent",
            borderRadius: theme.radii.sm,
            gap: theme.spacing.sm,
            paddingHorizontal: theme.spacing.xs,
            backgroundColor: state.pressed
              ? colors.surfaceMuted
              : "transparent",
          },
          disabled && shared.disabled,
          typeof style === "function" ? style(state) : style,
        ]}
      >
        <View
          style={[
            styles.choiceMark,
            {
              borderRadius: radio ? 999 : theme.radii.sm,
              borderColor: selected ? colors.primary : colors.borderStrong,
              backgroundColor:
                selected && !radio ? colors.primary : colors.surface,
            },
          ]}
        >
          {selected && (
            <View
              style={
                radio
                  ? [styles.dot, { backgroundColor: colors.primary }]
                  : [styles.tick, { borderColor: colors.onPrimary }]
              }
            />
          )}
        </View>
        {label ? (
          <Text size={controlSizes[size].text} style={styles.grow}>
            {label}
          </Text>
        ) : null}
      </Pressable>
    );
  },
);

export type CheckboxProps = ChoiceProps;

export const Checkbox: NativeComponent<CheckboxProps, typeof Pressable> =
  forwardRef<ComponentRef<typeof Pressable>, CheckboxProps>(function Checkbox(
    { checked, defaultChecked = false, onCheckedChange, ...props },
    ref,
  ) {
    const [selected, setSelected] = useControllable(
      checked,
      defaultChecked,
      onCheckedChange,
    );
    return (
      <ChoiceView
        {...props}
        ref={ref}
        selected={selected}
        changeSelection={() => setSelected(!selected)}
      />
    );
  });

const RadioContext = createContext<{
  value: string | null;
  select: (next: string) => void;
  disabled: boolean;
} | null>(null);

export interface RadioGroupProps extends ViewProps {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  disabled?: boolean;
}

export function RadioGroup({
  value,
  defaultValue = null,
  onValueChange,
  disabled = false,
  children,
  ...props
}: RadioGroupProps) {
  const [selection, select] = useControllable(
    value,
    defaultValue,
    onValueChange,
  );
  const context = useMemo(
    () => ({ value: selection, select, disabled }),
    [selection, select, disabled],
  );
  return (
    <RadioContext.Provider value={context}>
      <View {...props} role="radiogroup">
        {children}
      </View>
    </RadioContext.Provider>
  );
}

export interface RadioProps extends ChoiceProps {
  value: string;
}

export const Radio: NativeComponent<RadioProps, typeof Pressable> = forwardRef<
  ComponentRef<typeof Pressable>,
  RadioProps
>(function Radio(
  {
    value,
    checked,
    defaultChecked = false,
    onCheckedChange,
    disabled,
    ...props
  },
  ref,
) {
  const group = useContext(RadioContext);
  const [local, setLocal] = useControllable(
    checked,
    defaultChecked,
    onCheckedChange,
  );
  const selected = group ? group.value === value : local;
  return (
    <ChoiceView
      {...props}
      ref={ref}
      radio
      selected={selected}
      disabled={Boolean(disabled || group?.disabled)}
      changeSelection={() => {
        if (selected) return;
        if (group) group.select(value);
        else setLocal(true);
      }}
    />
  );
});

export interface SwitchProps extends NativeSwitchProps {
  defaultValue?: boolean;
}

export const Switch: NativeComponent<SwitchProps, typeof NativeSwitch> =
  forwardRef<ComponentRef<typeof NativeSwitch>, SwitchProps>(function Switch(
    { value, defaultValue = false, onValueChange, ...props },
    ref,
  ) {
    const { theme } = useTheme();
    const [selected, setSelected] = useControllable(
      value,
      defaultValue,
      onValueChange,
    );
    return (
      <NativeSwitch
        {...props}
        ref={ref}
        accessibilityRole="switch"
        accessibilityState={{
          ...props.accessibilityState,
          checked: selected,
          disabled: Boolean(props.disabled),
        }}
        value={selected}
        onValueChange={setSelected}
        trackColor={
          props.trackColor ?? {
            false: theme.colors.borderStrong,
            true: theme.colors.primary,
          }
        }
        thumbColor={
          props.thumbColor ??
          (selected ? theme.colors.onPrimary : theme.colors.surface)
        }
        ios_backgroundColor={
          props.ios_backgroundColor ?? theme.colors.borderStrong
        }
      />
    );
  });

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<
  PressableProps,
  "children" | "style"
> {
  label: string;
  options: readonly SelectOption[];
  placeholder?: string;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  size?: ControlSize;
  style?: PressableProps["style"];
}

export function Select({
  label,
  options,
  placeholder = "Choose an option",
  value,
  defaultValue = null,
  onValueChange,
  size = "md",
  disabled,
  style,
  onPress,
  ...props
}: SelectProps): ReactNode {
  const { theme, density } = useTheme();
  const [selected, setSelected] = useControllable(
    value,
    defaultValue,
    onValueChange,
  );
  const [open, setOpen] = useState(false);
  const trigger = useRef<ComponentRef<typeof Pressable> | null>(null);
  const close = useCallback(() => setOpen(false), []);
  const selectedOption = options.find((option) => option.value === selected);
  return (
    <>
      <Pressable
        {...props}
        ref={trigger}
        accessibilityRole="combobox"
        accessibilityLabel={props.accessibilityLabel ?? label}
        accessibilityValue={{ text: selectedOption?.label ?? placeholder }}
        accessibilityState={{
          ...props.accessibilityState,
          disabled: Boolean(disabled),
          expanded: open,
        }}
        disabled={disabled ?? false}
        onPress={(event) => {
          setOpen(true);
          onPress?.(event);
        }}
        style={(state) => [
          shared.row,
          styles.field,
          {
            minHeight: controlHeight(size, theme.density[density]),
            borderRadius: theme.radii.md,
            borderColor: theme.colors.borderStrong,
            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.sm,
            backgroundColor: state.pressed
              ? theme.colors.surfaceMuted
              : theme.colors.surface,
          },
          disabled && shared.disabled,
          typeof style === "function" ? style(state) : style,
        ]}
      >
        <Text
          size={controlSizes[size].text}
          tone={selectedOption ? "default" : "muted"}
        >
          {selectedOption?.label ?? placeholder}
        </Text>
      </Pressable>
      <ModalSurface
        open={open}
        onClose={close}
        label={label}
        returnFocus={trigger}
      >
        <ScrollView style={styles.chooser} keyboardShouldPersistTaps="handled">
          {options.map((option) => (
            <ChoiceView
              key={option.value}
              radio
              label={option.label}
              selected={option.value === selected}
              disabled={option.disabled ?? false}
              style={styles.option}
              changeSelection={() => {
                setSelected(option.value);
                close();
              }}
            />
          ))}
          {options.length === 0 && (
            <Text tone="muted">No options available.</Text>
          )}
        </ScrollView>
        <ChoiceCancel close={close} />
      </ModalSurface>
    </>
  );
}

function ChoiceCancel({ close }: { close: () => void }) {
  const { theme } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={close}
      style={[styles.option, { paddingHorizontal: theme.spacing.xs }]}
    >
      <Text style={{ color: theme.colors.primary }}>Cancel</Text>
    </Pressable>
  );
}
