import type { NativeComponent } from "./primitives.js";
import {
  createContext,
  forwardRef,
  useContext,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ComponentRef } from "react";
import {
  Pressable,
  FlatList,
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
import {
  useFieldFeedback,
  useOptionList,
  useMultiSelection,
  type MultiSelectOptions,
} from "@lucarix/hooks";
import type {
  TextFieldOptions,
  OptionListProps,
  SelectOption,
  FieldPresentation,
} from "@lucarix/hooks";
export type {
  SelectOption,
  OptionPage,
  CursorPage,
  OptionRequest,
} from "@lucarix/hooks";
import { Button } from "./button.js";
import { Label, Text } from "./typography.js";

export interface InputProps extends TextInputProps, TextFieldOptions {
  type?: "text" | "email" | "tel" | "password" | "url";
  required?: boolean;
  minLength?: number;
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
  feedback: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  fill: { flex: 1 },
  grow: { flexShrink: 1 },
  option: { minHeight: 44, justifyContent: "center" },
  chooser: { flexShrink: 1 },
});

function FieldNotes({
  reserveErrorSpace,
  helperText,
  error,
  count,
}: Pick<FieldPresentation, "helperText" | "error"> & {
  count?: string | undefined;
  reserveErrorSpace?: boolean | undefined;
}) {
  const { theme } = useTheme();
  return (
    <>
      {(helperText || count) && (
        <View style={[styles.feedback, { gap: theme.spacing.sm }]}>
          <Text size="sm" tone="muted" style={styles.fill}>
            {helperText}
          </Text>
          {count && (
            <Text size="sm" tone="muted">
              {count}
            </Text>
          )}
        </View>
      )}
      {reserveErrorSpace && !error && (
        <View style={{ height: theme.typography.lineHeight.sm }} />
      )}
      {error && (
        <Text
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          size="sm"
          style={{
            color: theme.colors.danger,
            borderStartWidth: 2,
            borderColor: theme.colors.danger,
            paddingStart: theme.spacing.sm,
          }}
        >
          {error}
        </Text>
      )}
    </>
  );
}

export const Input: NativeComponent<InputProps, typeof TextInput> = forwardRef<
  ComponentRef<typeof TextInput>,
  InputProps
>(function Input(all, ref) {
  const {
    size = "md",
    invalid,
    editable = true,
    style,
    onFocus,
    onBlur,
    onChangeText,
    label,
    labelPlacement,
    helperText,
    error,
    accentColor,
    required,
    minLength,
    messages,
    validate,
    type,
    showCount,
    reserveErrorSpace,
    onValueChange,
    validateOn,
    ...props
  } = all;
  const { theme, density } = useTheme();
  const [focused, setFocused] = useState(false);
  const node = useRef<ComponentRef<typeof TextInput>>(null);
  useImperativeHandle(ref, () => node.current!, []);
  const feedback = useFieldFeedback(
    props.value,
    props.defaultValue ?? "",
    {
      type,
      required,
      minLength,
      maxLength: props.maxLength,
      validate,
      messages,
    },
    { onValueChange, error, showCount, validateOn },
  );
  const padding = theme.spacing[controlSizes[size].padding];
  const inside = !!label && labelPlacement === "inside";
  const border = {
    borderRadius: theme.radii.md,
    borderWidth: focused ? 2 : 1,
    borderColor:
      invalid || feedback.error
        ? theme.colors.danger
        : focused
          ? (accentColor ?? theme.colors.focusRing)
          : theme.colors.borderStrong,
    backgroundColor: editable
      ? theme.colors.surface
      : theme.colors.surfaceMuted,
  };
  const isEmail = type === "email";
  const input = (
    <TextInput
      {...(isEmail
        ? ({
            keyboardType: "email-address",
            autoCapitalize: "none",
            autoCorrect: false,
            autoComplete: "email",
          } as const)
        : type === "password"
          ? { secureTextEntry: true }
          : type === "tel"
            ? ({ keyboardType: "phone-pad" } as const)
            : type === "url"
              ? ({ keyboardType: "url", autoCapitalize: "none" } as const)
              : {})}
      {...props}
      ref={node}
      accessibilityLabel={props.accessibilityLabel ?? label}
      accessibilityHint={
        [
          props.accessibilityHint,
          required && "Required",
          helperText,
          feedback.error,
        ]
          .filter(Boolean)
          .join(". ") || undefined
      }
      editable={editable}
      placeholderTextColor={
        props.placeholderTextColor ?? theme.colors.foregroundMuted
      }
      selectionColor={
        props.selectionColor ?? accentColor ?? theme.colors.primary
      }
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        feedback.blur();
        onBlur?.(event);
      }}
      onChangeText={(next) => {
        feedback.change(next);
        onChangeText?.(next);
      }}
      accessibilityState={{
        ...props.accessibilityState,
        disabled: !editable || Boolean(props.accessibilityState?.disabled),
      }}
      style={[
        styles.field,
        textStyle(theme, controlSizes[size].text),
        {
          minHeight: inside
            ? Math.max(34, controlHeight(size, theme.density[density]) - 12)
            : controlHeight(size, theme.density[density]),
          paddingHorizontal: padding,
          paddingVertical: theme.spacing.sm,
        },
        inside ? { borderWidth: 0, paddingTop: 0 } : border,
        style,
      ]}
    />
  );
  const title = label && (
    <Pressable
      accessible={false}
      focusable={false}
      disabled={!editable}
      onPress={() => node.current?.focus()}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Text
        accessible={false}
        size={inside ? "xs" : "sm"}
        style={[
          { fontWeight: theme.typography.fontWeight.medium },
          inside
            ? {
                paddingHorizontal: padding,
                paddingTop: theme.spacing.sm,
                color: focused
                  ? (accentColor ?? theme.colors.primary)
                  : theme.colors.foregroundMuted,
              }
            : undefined,
        ]}
      >
        {required ? label + " *" : label}
      </Text>
    </Pressable>
  );
  const framed =
    label ||
    helperText ||
    showCount ||
    reserveErrorSpace ||
    error !== undefined ||
    validate ||
    type === "email" ||
    required ||
    minLength ||
    props.maxLength != null ||
    validateOn === "manual";
  if (!framed) return input;
  return (
    <View style={{ gap: theme.spacing.xs }}>
      {inside ? (
        <View style={border}>
          {title}
          {input}
        </View>
      ) : (
        <>
          {title}
          {input}
        </>
      )}
      <FieldNotes
        helperText={helperText}
        error={feedback.error}
        reserveErrorSpace={reserveErrorSpace}
        count={feedback.count}
      />
    </View>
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
  accentColor?: string | undefined;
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
      accentColor,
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
              borderColor: selected
                ? (accentColor ?? colors.primary)
                : colors.borderStrong,
              backgroundColor:
                selected && !radio
                  ? (accentColor ?? colors.primary)
                  : colors.surface,
            },
          ]}
        >
          {selected && (
            <View
              style={
                radio
                  ? [
                      styles.dot,
                      { backgroundColor: accentColor ?? colors.primary },
                    ]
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
  label?: string;
  accentColor?: string;
  defaultValue?: boolean;
}

export const Switch: NativeComponent<SwitchProps, typeof NativeSwitch> =
  forwardRef<ComponentRef<typeof NativeSwitch>, SwitchProps>(function Switch(
    {
      label,
      accentColor,
      value,
      defaultValue = false,
      onValueChange,
      ...props
    },
    ref,
  ) {
    const { theme } = useTheme();
    const [selected, setSelected] = useControllable(
      value,
      defaultValue,
      onValueChange,
    );
    const control = (
      <NativeSwitch
        {...props}
        ref={ref}
        accessibilityRole="switch"
        accessibilityLabel={props.accessibilityLabel ?? label}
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
            true: accentColor ?? theme.colors.primary,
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
    return label ? (
      <View style={[shared.row, { gap: theme.spacing.sm }]}>
        {control}
        <Text
          accessible={false}
          size="sm"
          style={styles.grow}
          onPress={() => {
            if (!props.disabled) setSelected(!selected);
          }}
        >
          {label}
        </Text>
      </View>
    ) : (
      control
    );
  });

export interface SelectProps
  extends
    Omit<PressableProps, "children" | "style">,
    OptionListProps,
    FieldPresentation {
  label: string;
  placeholder?: string;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  size?: ControlSize;
  style?: PressableProps["style"];
}

const SelectBase = forwardRef<
  ComponentRef<typeof Pressable>,
  SelectProps & { multi?: MultiModel }
>(function Select(all, ref) {
  const {
    label,
    labelPlacement,
    helperText,
    error,
    accentColor,
    options,
    multi,
    placeholder = "Choose an option",
    value,
    defaultValue = null,
    onValueChange,
    size = "md",
    disabled,
    style,
    onPress,
    searchable,
    searchPlaceholder,
    pageSize,
    clearable,
    filterOption,
    loadOptions,
    virtualized,
    optionHeight,
    previousLabel,
    nextLabel,
    retryLabel,
    pageLabel,
    debounceMs,
    emptyText,
    loadingText,
    loadErrorText,
    ...props
  } = all;
  const { theme, density } = useTheme();
  const [selected, setSelected] = useControllable(
    value,
    defaultValue,
    onValueChange,
  );
  const [open, setOpen] = useState(false);
  const list = useOptionList(
    {
      options,
      pageSize,
      filterOption,
      loadOptions,
      debounceMs,
      ...(pageLabel && { pageLabel }),
    },
    selected,
    open && !disabled,
  );
  const trigger = useRef<ComponentRef<typeof Pressable> | null>(null);
  useImperativeHandle(ref, () => trigger.current!, []);
  const close = () => {
    setOpen(false);
    list.search("");
  };
  const text = multi?.values.length
    ? multi.values.length + " selected"
    : (list.selected?.label ?? placeholder);
  const rowHeight = Number.isFinite(optionHeight)
    ? Math.max(44, optionHeight!)
    : undefined;
  const renderOption = (option: SelectOption) => (
    <ChoiceView
      key={option.value}
      radio={!multi}
      label={option.label}
      selected={multi?.selected(option) ?? option.value === selected}
      disabled={multi?.unavailable(option) ?? option.disabled ?? false}
      accentColor={accentColor}
      style={[styles.option, rowHeight ? { minHeight: rowHeight } : null]}
      changeSelection={() => {
        if (multi) {
          multi.toggle(option);
          return;
        }
        list.remember(option);
        setSelected(option.value);
        close();
      }}
    />
  );
  const footer = (
    <>
      {list.loading ? (
        <Text accessibilityLiveRegion="polite" tone="muted">
          {loadingText ?? "Loading…"}
        </Text>
      ) : list.failed ? (
        <>
          <Text accessibilityRole="alert">
            {loadErrorText ?? "Could not load options."}
          </Text>
          <Button variant="outline" onPress={list.retry}>
            {retryLabel ?? "Retry"}
          </Button>
        </>
      ) : (
        list.items.length === 0 && (
          <Text accessibilityLiveRegion="polite" tone="muted">
            {emptyText ?? "No options available."}
          </Text>
        )
      )}
      {list.pages > 1 && (
        <>
          <Text accessibilityLiveRegion="polite" tone="muted" size="sm">
            {list.pageText}
          </Text>
          <View style={[styles.feedback, { flexWrap: "wrap" }]}>
            <Button
              size="sm"
              variant="ghost"
              disabled={list.loading || list.page === 1}
              onPress={() => list.goTo(list.page - 1)}
            >
              {previousLabel ?? "Previous"}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={list.loading || list.page === list.pages}
              onPress={() => list.goTo(list.page + 1)}
            >
              {nextLabel ?? "Next"}
            </Button>
          </View>
        </>
      )}
      {clearable && (multi ? multi.values.length > 0 : selected !== null) && (
        <Button
          variant="ghost"
          tone="neutral"
          onPress={() => {
            if (multi) {
              multi.clear();
              return;
            }
            setSelected(null);
            close();
          }}
        >
          Clear selection
        </Button>
      )}
    </>
  );
  const searchLabel = searchPlaceholder ?? "Search " + label.toLowerCase();
  return (
    <View style={{ gap: theme.spacing.xs }}>
      {labelPlacement === "outside" && <Label>{label}</Label>}
      <Pressable
        {...props}
        ref={trigger}
        accessibilityRole="combobox"
        accessibilityLabel={props.accessibilityLabel ?? label}
        accessibilityHint={
          [props.accessibilityHint, helperText, error]
            .filter(Boolean)
            .join(". ") || undefined
        }
        accessibilityValue={{ text: text }}
        accessibilityState={{
          ...props.accessibilityState,
          disabled: !!disabled,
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
            borderColor: error
              ? theme.colors.danger
              : open
                ? (accentColor ?? theme.colors.focusRing)
                : theme.colors.borderStrong,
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
        <View style={styles.fill}>
          {labelPlacement === "inside" && (
            <Label size="xs" tone="muted">
              {label}
            </Label>
          )}
          <Text
            size={controlSizes[size].text}
            tone={multi?.values.length || list.selected ? "default" : "muted"}
          >
            {text}
          </Text>
        </View>
        <View
          style={{
            width: 8,
            height: 8,
            borderBottomWidth: 2,
            borderRightWidth: 2,
            borderColor: theme.colors.foregroundMuted,
            transform: [{ rotate: "45deg" }],
          }}
        />
      </Pressable>
      {!!multi?.values.length && (
        <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
          {multi.visible.map((o) => (
            <Button
              key={o.value}
              variant="outline"
              size="sm"
              disabled={!!disabled || !!o.disabled}
              accessibilityLabel={multi.removeLabel?.(o.label)}
              onPress={() => multi.toggle(o)}
            >
              {o.label + " ×"}
            </Button>
          ))}
        </View>
      )}
      <FieldNotes helperText={helperText} error={error} />
      <ModalSurface
        open={open && !disabled}
        onClose={close}
        label={label}
        returnFocus={trigger}
      >
        {searchable && (
          <Input
            accessibilityLabel={searchLabel}
            placeholder={searchLabel}
            value={list.query}
            onValueChange={list.search}
            autoCorrect={false}
            autoCapitalize="none"
            accentColor={accentColor}
          />
        )}
        {(virtualized ?? list.items.length > 100) ? (
          <FlatList
            key={JSON.stringify([list.query, list.page])}
            style={styles.chooser}
            keyboardShouldPersistTaps="handled"
            data={list.items}
            initialNumToRender={12}
            windowSize={5}
            keyExtractor={(item) => item.value}
            renderItem={({ item }) => renderOption(item)}
            ListFooterComponent={footer}
          />
        ) : (
          <ScrollView
            style={styles.chooser}
            keyboardShouldPersistTaps="handled"
          >
            {list.items.map(renderOption)}
            {footer}
          </ScrollView>
        )}

        {multi ? (
          <Button onPress={close}>{multi.doneLabel}</Button>
        ) : (
          <ChoiceCancel close={close} />
        )}
      </ModalSurface>
    </View>
  );
});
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

export const Select: NativeComponent<SelectProps, typeof Pressable> =
  forwardRef<ComponentRef<typeof Pressable>, SelectProps>(
    function Select(props, ref) {
      return <SelectBase {...props} ref={ref} />;
    },
  );
export interface MultiSelectProps
  extends
    Omit<SelectProps, "value" | "defaultValue" | "onValueChange">,
    MultiSelectOptions {}
type MultiModel = ReturnType<typeof useMultiSelection> &
  Pick<MultiSelectOptions, "doneLabel" | "removeLabel">;
export const MultiSelect: NativeComponent<MultiSelectProps, typeof Pressable> =
  /* @__PURE__ */ forwardRef<ComponentRef<typeof Pressable>, MultiSelectProps>(
    function MultiSelect(all, ref) {
      const {
        value,
        defaultValue,
        onValueChange,
        maxSelected,
        doneLabel = "Done",
        removeLabel = (label: string) => "Remove " + label,
        ...props
      } = all;
      const multi = useMultiSelection({
        value,
        defaultValue,
        onValueChange,
        ...(maxSelected === undefined ? {} : { maxSelected }),
        options: props.options,
      });
      return (
        <SelectBase
          {...props}
          multi={{ ...multi, doneLabel, removeLabel }}
          ref={ref}
        />
      );
    },
  );
