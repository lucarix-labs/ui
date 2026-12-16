import { flushSync } from "react-dom";
import { forwardRef, useState, useRef, useImperativeHandle } from "react";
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
import { Input, type InputProps } from "./fields.js";
import { Button } from "./button.js";
import { DatePicker } from "./calendar.js";
import { useFormReset } from "./field-frame.js";
import styles from "../styles/advanced-fields.module.css";
type Node = HTMLInputElement;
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
>(function DecimalInput({ model, name, ...props }, ref) {
  const node = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => node.current!, []);
  useFormReset(node, model.reset);
  return (
    <>
      {name && (
        <input
          type="hidden"
          name={name}
          value={model.current}
          form={props.form}
          disabled={props.disabled}
        />
      )}
      <Input
        inputMode="decimal"
        {...props}
        ref={node}
        value={model.display}
        validate={model.validate}
        onValueChange={model.input}
        onFocus={(event) => {
          // Commit the editing value before the browser selects or replaces it.
          flushSync(model.focus);
          event.currentTarget.select();
          props.onFocus?.(event);
        }}
        onBlur={(event) => {
          model.blur();
          props.onBlur?.(event);
        }}
      />
    </>
  );
});
export type CurrencyInputProps = FormattedInput & CurrencyOptions;
export const CurrencyInput = /* @__PURE__ */ forwardRef<
  Node,
  CurrencyInputProps
>(function CurrencyInput(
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
    name,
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
  return <DecimalInput {...props} name={name} ref={ref} model={model} />;
});
export type PercentageInputProps = Omit<FormattedInput, "min" | "max"> &
  PercentageOptions;
export const PercentageInput = /* @__PURE__ */ forwardRef<
  Node,
  PercentageInputProps
>(function PercentageInput(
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
    name,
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
  return <DecimalInput {...props} name={name} ref={ref} model={model} />;
});
export type PhoneInputProps = FormattedInput & PhoneOptions;
export const PhoneInput = /* @__PURE__ */ forwardRef<Node, PhoneInputProps>(
  function PhoneInput(
    {
      country,
      callingCode,
      minDigits,
      invalidMessage,
      value,
      defaultValue,
      onValueChange,
      validate,
      name,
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
    const node = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => node.current!, []);
    useFormReset(node, model.reset);
    return (
      <>
        {name && (
          <input
            type="hidden"
            name={name}
            value={model.current}
            form={props.form}
            disabled={props.disabled}
          />
        )}
        <Input
          type="tel"
          autoComplete="tel"
          {...props}
          ref={node}
          value={model.display}
          validate={model.validate}
          onValueChange={model.input}
        />
      </>
    );
  },
);
export type OtpInputProps = FormattedInput & OtpOptions;
export const OtpInput = /* @__PURE__ */ forwardRef<Node, OtpInputProps>(
  function OtpInput(
    {
      length,
      invalidMessage,
      onComplete,
      value,
      defaultValue,
      onValueChange,
      validate,
      name,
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
    const node = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => node.current!, []);
    useFormReset(node, model.reset);
    return (
      <>
        {name && (
          <input
            type="hidden"
            name={name}
            value={model.current}
            form={props.form}
            disabled={props.disabled}
          />
        )}
        <Input
          inputMode="numeric"
          autoComplete="one-time-code"
          {...props}
          ref={node}
          value={model.display}
          validate={model.validate}
          onValueChange={model.input}
          style={{
            letterSpacing: ".18em",
            fontVariantNumeric: "tabular-nums",
            ...props.style,
          }}
        />
      </>
    );
  },
);
export type PasswordInputProps = Omit<
  InputProps,
  "type" | "endAdornment" | "secureTextEntry" | "multiline"
> & { label: string; showLabel?: string; hideLabel?: string };
export const PasswordInput = /* @__PURE__ */ forwardRef<
  Node,
  PasswordInputProps
>(function PasswordInput(
  { showLabel = "Show", hideLabel = "Hide", ...props },
  ref,
) {
  const [shown, setShown] = useState(false);
  const toggle = (
    <Button
      variant="ghost"
      size="sm"
      disabled={!!props.disabled}
      aria-pressed={shown}
      aria-label={(shown ? hideLabel : showLabel) + " " + props.label}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => setShown(!shown)}
    >
      {shown ? hideLabel : showLabel}
    </Button>
  );
  const node = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => node.current!, []);
  useFormReset(node, () => setShown(false));
  return (
    <Input
      autoComplete="current-password"
      {...props}
      ref={node}
      type={shown ? "text" : "password"}
      endAdornment={toggle}
    />
  );
});
export type DateRangePickerProps = DateRangeOptions & {
  startName?: string;
  endName?: string;
};
export function DateRangePicker(props: DateRangePickerProps) {
  const range = useDateRange(props);
  const clear =
    props.clearable && (range.start || range.end) ? (
      <Button
        disabled={!!props.disabled}
        variant="ghost"
        size="sm"
        onClick={range.clear}
      >
        {props.clearLabel ?? "Clear dates"}
      </Button>
    ) : null;
  const node = useRef<HTMLFieldSetElement>(null);
  useFormReset(node, range.reset);
  return (
    <fieldset ref={node} className={styles.range} aria-invalid={!!props.error}>
      <legend>{props.label}</legend>
      <div>
        {[range.first, range.last].map((part, i) => {
          const name = i === 0 ? props.startName : props.endName;
          return (
            <div key={i}>
              <span>{part.label}</span>
              <DatePicker {...part} {...(name ? { name } : {})} />
            </div>
          );
        })}
      </div>
      {clear}
      {props.helperText && <small>{props.helperText}</small>}
      {props.error && <small role="alert">{props.error}</small>}
    </fieldset>
  );
}
export type FormErrorSummaryProps = ErrorSummaryProps;
export function FormErrorSummary({
  items,
  title = "Check these fields",
}: FormErrorSummaryProps) {
  if (!items.length) return null;
  return (
    <div role="alert" className={styles.errors}>
      <strong>{title}</strong>
      <ul>
        {items.map((item) => (
          <li key={item.name}>
            <button type="button" onClick={item.focus}>
              {item.message}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
