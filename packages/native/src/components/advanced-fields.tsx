import { forwardRef, useState, type ComponentRef } from "react";
import {
  useCurrencyField,
  usePercentageField,
  usePhoneField,
  useOtpField,
  useDateRange,
  type CurrencyOptions,
  type PercentageOptions,
  type PhoneOptions,
  type OtpOptions,
  type DateRangeOptions,
  type ErrorSummaryProps,
} from "@lucarix/hooks";
import { Input, type InputProps } from "./controls.js";
import { Button } from "./button.js";
import { DatePicker } from "./calendar.js";
import { View, type TextInput } from "react-native";
import { Label, Text } from "./typography.js";
import type { NativeComponent } from "./primitives.js";
import { useTheme } from "../providers/theme-provider.js";
type Node = ComponentRef<typeof TextInput>;
export type { DateRange } from "@lucarix/hooks";
type FormattedInput = Omit<
  InputProps,
  | "type"
  | "value"
  | "defaultValue"
  | "maxLength"
  | "minLength"
  | "onChangeText"
  | "multiple"
  | "multiline"
  | "pattern"
> & {
  label: string;
  value?: string | undefined;
  defaultValue?: string | undefined;
};
const DecimalInput = /* @__PURE__ */ forwardRef<
  Node,
  Omit<FormattedInput, "min" | "max"> & {
    model: ReturnType<typeof useCurrencyField>;
  }
>(function DecimalInput({ model, ...props }, ref) {
  return (
    <Input
      inputMode="decimal"
      selectTextOnFocus
      {...props}
      ref={ref}
      value={model.display}
      validate={model.validate}
      onValueChange={model.input}
      onFocus={(event) => {
        model.focus();
        props.onFocus?.(event);
      }}
      onBlur={(event) => {
        model.blur();
        props.onBlur?.(event);
      }}
    />
  );
});
export type CurrencyInputProps = FormattedInput & CurrencyOptions;
export const CurrencyInput: NativeComponent<
  CurrencyInputProps,
  typeof TextInput
> = /* @__PURE__ */ forwardRef<Node, CurrencyInputProps>(function CurrencyInput(
  {
    currency,
    locale,
    fractionDigits,
    allowNegative,
    invalidMessage,
    value,
    defaultValue,
    onValueChange,
    validate,
    ...props
  },
  ref,
) {
  const model = useCurrencyField({
    currency,
    locale,
    fractionDigits,
    allowNegative,
    invalidMessage,
    value,
    defaultValue,
    onValueChange,
    validate,
  });

  return <DecimalInput {...props} ref={ref} model={model} />;
});
export type PercentageInputProps = Omit<FormattedInput, "min" | "max"> &
  PercentageOptions;
export const PercentageInput: NativeComponent<
  PercentageInputProps,
  typeof TextInput
> = /* @__PURE__ */ forwardRef<Node, PercentageInputProps>(
  function PercentageInput(
    {
      min,
      locale,
      fractionDigits,
      max,
      invalidMessage,
      value,
      defaultValue,
      onValueChange,
      validate,
      ...props
    },
    ref,
  ) {
    const model = usePercentageField({
      min,
      locale,
      fractionDigits,
      max,
      invalidMessage,
      value,
      defaultValue,
      onValueChange,
      validate,
    });

    return <DecimalInput {...props} ref={ref} model={model} />;
  },
);
export type PhoneInputProps = FormattedInput & PhoneOptions;
export const PhoneInput: NativeComponent<PhoneInputProps, typeof TextInput> =
  /* @__PURE__ */ forwardRef<Node, PhoneInputProps>(function PhoneInput(
    {
      country,
      callingCode,
      minDigits,
      invalidMessage,
      value,
      defaultValue,
      onValueChange,
      validate,
      ...props
    },
    ref,
  ) {
    const model = usePhoneField({
      country,
      callingCode,
      minDigits,
      invalidMessage,
      value,
      defaultValue,
      onValueChange,
      validate,
    });

    return (
      <Input
        type="tel"
        autoComplete="tel"
        {...props}
        ref={ref}
        value={model.display}
        validate={model.validate}
        onValueChange={model.input}
      />
    );
  });
export type OtpInputProps = FormattedInput & OtpOptions;
export const OtpInput: NativeComponent<OtpInputProps, typeof TextInput> =
  /* @__PURE__ */ forwardRef<Node, OtpInputProps>(function OtpInput(
    {
      length,
      invalidMessage,
      onComplete,
      value,
      defaultValue,
      onValueChange,
      validate,
      ...props
    },
    ref,
  ) {
    const model = useOtpField({
      length,
      invalidMessage,
      onComplete,
      value,
      defaultValue,
      onValueChange,
      validate,
    });

    return (
      <Input
        inputMode="numeric"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        {...props}
        ref={ref}
        value={model.display}
        validate={model.validate}
        onValueChange={model.input}
        style={[
          { letterSpacing: 3, fontVariant: ["tabular-nums"] },
          props.style,
        ]}
      />
    );
  });
export type PasswordInputProps = Omit<
  InputProps,
  "type" | "endAdornment" | "secureTextEntry" | "multiline"
> & { label: string; showLabel?: string; hideLabel?: string };
export const PasswordInput: NativeComponent<
  PasswordInputProps,
  typeof TextInput
> = /* @__PURE__ */ forwardRef<Node, PasswordInputProps>(function PasswordInput(
  { showLabel = "Show", hideLabel = "Hide", ...props },
  ref,
) {
  const [shown, setShown] = useState(false);
  const toggle = (
    <Button
      variant="ghost"
      size="sm"
      disabled={props.editable === false}
      accessibilityState={{ checked: shown }}
      accessibilityLabel={(shown ? hideLabel : showLabel) + " " + props.label}
      onPress={() => setShown(!shown)}
    >
      {shown ? hideLabel : showLabel}
    </Button>
  );
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <View style={{ flex: 1 }}>
        <Input
          autoComplete="current-password"
          autoCorrect={false}
          autoCapitalize="none"
          {...props}
          ref={ref}
          secureTextEntry={!shown}
        />
      </View>
      {toggle}
    </View>
  );
});
export type DateRangePickerProps = DateRangeOptions;
export function DateRangePicker(props: DateRangePickerProps) {
  const range = useDateRange(props);
  const clear =
    props.clearable && (range.start || range.end) ? (
      <Button
        disabled={!!props.disabled}
        variant="ghost"
        size="sm"
        onPress={range.clear}
      >
        {props.clearLabel ?? "Clear dates"}
      </Button>
    ) : null;
  const { theme } = useTheme();
  return (
    <View style={{ gap: theme.spacing.xs }}>
      <Label>{props.label}</Label>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: theme.spacing.sm,
        }}
      >
        {[range.first, range.last].map((part, i) => (
          <View key={i} style={{ flexGrow: 1, flexBasis: 132, gap: 4 }}>
            <Label size="xs" tone="muted">
              {part.label}
            </Label>
            <DatePicker {...part} />
          </View>
        ))}
      </View>
      {clear}
      {props.helperText && (
        <Text tone="muted" size="sm">
          {props.helperText}
        </Text>
      )}
      {props.error && (
        <Text accessibilityRole="alert" style={{ color: theme.colors.danger }}>
          {props.error}
        </Text>
      )}
    </View>
  );
}
export type FormErrorSummaryProps = ErrorSummaryProps;
export function FormErrorSummary({
  items,
  title = "Check these fields",
}: FormErrorSummaryProps) {
  const { theme } = useTheme();
  if (!items.length) return null;
  return (
    <View
      style={{
        gap: 4,
        padding: theme.spacing.sm,
        borderWidth: 1,
        borderRadius: theme.radii.md,
        borderColor: theme.colors.danger,
      }}
    >
      <Text
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={{ color: theme.colors.danger }}
      >
        {title}
      </Text>
      {items.map((item) => (
        <Text
          key={item.name}
          accessibilityRole="button"
          style={{ textDecorationLine: "underline", paddingVertical: 10 }}
          onPress={item.focus}
        >
          {item.message}
        </Text>
      ))}
    </View>
  );
}
