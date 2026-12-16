import {
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js/max";
import { useMemo, useState } from "react";
import type { TextFieldOptions } from "./field.js";
import type { OptionListProps, SelectOption } from "./option-list.js";

interface ValueProps<T> {
  value?: T | undefined;
  defaultValue?: T | undefined;
  onValueChange?: ((value: T) => void) | undefined;
}

export function useFieldValue<T>(props: ValueProps<T>, fallback: T) {
  const initial =
    props.defaultValue === undefined ? fallback : props.defaultValue;
  const [local, setLocal] = useState(initial);
  const current = props.value === undefined ? local : props.value;
  function change(value: T) {
    if (props.value === undefined) setLocal(value);
    if (!Object.is(current, value)) props.onValueChange?.(value);
  }
  return { current, change, reset: () => setLocal(initial) };
}

export interface CurrencyOptions {
  currency?: string | undefined;
  locale?: string | undefined;
  fractionDigits?: number | undefined;
  allowNegative?: boolean | undefined;
  invalidMessage?: string | undefined;
}

export interface PercentageOptions extends Omit<
  CurrencyOptions,
  "currency" | "allowNegative"
> {
  min?: number | undefined;
  max?: number | undefined;
}

export interface PhoneOptions {
  country?: CountryCode | undefined;
  callingCode?: string | undefined;
  minDigits?: number | undefined;
  invalidMessage?: string | undefined;
}

export interface OtpOptions {
  length?: number | undefined;
  onComplete?: ((code: string) => void) | undefined;
  invalidMessage?: string | undefined;
}

type TextValue = ValueProps<string> & Pick<TextFieldOptions, "validate">;
const stripDirection = (value: string) =>
  value.replace(/[\u061c\u200e\u200f]/g, "");

function decimalCodec(
  {
    locale = "en-IN",
    currency = "INR",
    fractionDigits,
    allowNegative = false,
    invalidMessage = "Enter a valid amount.",
  }: CurrencyOptions,
  percent = false,
) {
  const options: Intl.NumberFormatOptions = {
    style: percent ? "percent" : "currency",
    currency,
    numberingSystem: "latn",
    ...(fractionDigits === undefined
      ? {}
      : {
          minimumFractionDigits: fractionDigits,
          maximumFractionDigits: fractionDigits,
        }),
  };
  const formatter = new Intl.NumberFormat(locale, options);
  const parts = formatter.formatToParts(percent ? -123.4567 : -12345.67);
  const separator = (type: string) =>
    parts.find((part) => part.type === type)?.value;
  const decimal =
    separator("decimal") ??
    new Intl.NumberFormat(locale, { numberingSystem: "latn" })
      .formatToParts(1.2)
      .find((p) => p.type === "decimal")?.value ??
    ".";
  const precision = formatter.resolvedOptions().maximumFractionDigits ?? 2;
  const symbol = percent
    ? (separator("percentSign") ?? "%")
    : (separator("currency") ?? currency);
  const group = separator("group");
  const minus = separator("minusSign") ?? "-";
  // Hermes only accepts numbers in formatToParts. Derive the grouping
  // pattern once from a safe sample, then apply it to the exact input digits.
  const groups = formatter
    .formatToParts(123456789012)
    .filter((part) => part.type === "integer");
  const primary = groups[groups.length - 1]?.value.length ?? 3;
  const secondary = groups[groups.length - 2]?.value.length ?? primary;
  const threshold = formatter
    .formatToParts(percent ? 10 : 1000)
    .some((p) => p.type === "group")
    ? 4
    : 5;
  function groupDigits(text: string) {
    const digits = text.replace(/^0+(?=\d)/, "");
    if (!group || digits.length < threshold) return digits;
    const chunks = [digits.slice(-primary)];
    for (let end = digits.length - primary; end > 0; end -= secondary) {
      chunks.push(digits.slice(Math.max(0, end - secondary), end));
    }
    return chunks.reverse().join(group);
  }
  const parse = (raw: string) => {
    let text = stripDirection(raw)
      .trim()
      .replace(symbol, "")
      .replace(percent ? "%" : currency, "")
      .replace(minus, "-")
      .replace(/[\s\u00a0\u202f]/g, "");
    if (group && text.includes(group)) {
      // Only strip a thousands separator from a valid, locale-grouped integer.
      // A pasted decimal in another locale must never turn 12,50 into 1250.
      const [integer = "", ...fraction] = text.replace(/^-/, "").split(decimal);
      const digits = integer.split(group).join("");
      if (
        !/^\d+$/.test(digits) ||
        fraction.some((part) => part.includes(group))
      )
        return text;
      if (integer !== groupDigits(digits)) return text;
      text = text.split(group).join("");
    }
    if (decimal !== ".") text = text.replace(decimal, ".");
    return text.replace(/^(-?)\./, (_, sign: string) => sign + "0.");
  };
  const validate = (raw: string) => {
    if (!raw) return;
    if (
      !/^-?\d+(?:\.\d*)?$/.test(raw) ||
      (!allowNegative && raw.startsWith("-")) ||
      (raw.includes(".") &&
        (precision === 0 || (raw.split(".")[1]?.length ?? 0) > precision))
    )
      return invalidMessage;
  };
  const edit = (raw: string) => raw.replace(".", decimal);
  function format(raw: string) {
    if (!raw || validate(raw)) return edit(raw);
    const [whole = "0", remain = ""] = raw.split(".");
    const integer = groupDigits(whole.replace("-", ""));
    return formatter
      .formatToParts((raw.startsWith("-") ? -1 : 1) * (percent ? 0.01 : 1))
      .map((part) =>
        part.type === "integer"
          ? integer
          : part.type === "fraction"
            ? remain.padEnd(precision, "0")
            : part.value,
      )
      .join("");
  }
  return { parse, format, edit, validate, precision };
}

export function currencyCodec(options: CurrencyOptions = {}) {
  return decimalCodec(options);
}

export function percentageCodec({
  locale = "en-US",
  fractionDigits = 2,
  min = 0,
  max = 100,
  invalidMessage = "Enter a percentage between " + min + " and " + max + ".",
}: PercentageOptions = {}) {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min > max)
    throw new RangeError("Invalid percentage range.");
  const codec = decimalCodec(
    { locale, fractionDigits, allowNegative: min < 0, invalidMessage },
    true,
  );
  const validate = (raw: string) =>
    codec.validate(raw) ??
    (raw && (Number(raw) < min || Number(raw) > max)
      ? invalidMessage
      : undefined);
  return { ...codec, validate };
}

export function usePercentageField(props: PercentageOptions & TextValue) {
  const { locale, fractionDigits, min, max, invalidMessage } = props;
  const codec = useMemo(
    () => percentageCodec({ locale, fractionDigits, min, max, invalidMessage }),
    [locale, fractionDigits, min, max, invalidMessage],
  );
  return useDecimalField(props, codec);
}

export function useCurrencyField(props: CurrencyOptions & TextValue) {
  const { locale, currency, fractionDigits, allowNegative, invalidMessage } =
    props;
  const codec = useMemo(
    () =>
      currencyCodec({
        locale,
        currency,
        fractionDigits,
        allowNegative,
        invalidMessage,
      }),
    [locale, currency, fractionDigits, allowNegative, invalidMessage],
  );
  return useDecimalField(props, codec);
}

function useDecimalField(
  props: TextValue,
  codec: ReturnType<typeof currencyCodec>,
) {
  const model = useFieldValue(props, "");
  const [editing, setEditing] = useState(false);
  return {
    ...model,
    display: editing ? codec.edit(model.current) : codec.format(model.current),
    focus: () => setEditing(true),
    blur: () => setEditing(false),
    input: (next: string) => model.change(codec.parse(next)),
    validate: () =>
      codec.validate(model.current) ?? props.validate?.(model.current),
  };
}

export function phoneNumber(text: string, callingCode = "") {
  const cleaned = text.trim().replace(/[\s().-]/g, "");
  if (!cleaned) return "";
  if (cleaned.startsWith("+")) return cleaned;
  if (cleaned.startsWith("00")) return "+" + cleaned.slice(2);
  return callingCode + cleaned;
}

/** Keep incomplete input editable until a national or international number is valid. */
export function countryPhoneNumber(text: string, country: CountryCode) {
  const cleaned = phoneNumber(text);
  if (!/^\+?\d+$/.test(cleaned)) return cleaned;
  const number = parsePhoneNumberFromString(cleaned, {
    defaultCountry: country,
    extract: false,
  });
  return number?.isValid() ? number.number : cleaned;
}

export function usePhoneField(props: PhoneOptions & TextValue) {
  const model = useFieldValue(props, "");
  const {
    country,
    callingCode = "",
    minDigits = country ? 1 : 7,
    invalidMessage = country
      ? "Enter a valid phone number."
      : "Enter an international number with a country code.",
  } = props;
  const parse = (text: string) =>
    country
      ? countryPhoneNumber(text, country)
      : phoneNumber(text, callingCode);
  return {
    ...model,
    current: country ? parse(model.current) : model.current,
    display: model.current,
    input: (text: string) =>
      model.change(
        !country &&
          callingCode &&
          model.current === callingCode &&
          text.length < callingCode.length
          ? ""
          : parse(text),
      ),
    validate: () => {
      const phone = parse(model.current);
      if (
        phone &&
        (!/^\+[1-9]\d{0,14}$/.test(phone) ||
          phone.length - 1 < minDigits ||
          (country &&
            !parsePhoneNumberFromString(phone, { extract: false })?.isValid()))
      )
        return invalidMessage;
      return props.validate?.(phone);
    },
  };
}

export function useOtpField(props: OtpOptions & TextValue) {
  const model = useFieldValue(props, "");
  const length = props.length ?? 6;
  if (!Number.isInteger(length) || length < 1 || length > 12)
    throw new RangeError("OTP length must be between 1 and 12.");
  function input(text: string) {
    const code = text.replace(/\D/g, "").slice(0, length);
    if (code === model.current) return;
    model.change(code);
    if (code.length === length) props.onComplete?.(code);
  }
  return {
    ...model,
    display: model.current,
    input,
    validate: () =>
      model.current &&
      (model.current.length !== length || /\D/.test(model.current))
        ? (props.invalidMessage ?? "Enter all " + length + " digits.")
        : props.validate?.(model.current),
  };
}

export interface MultiSelectOptions extends ValueProps<readonly string[]> {
  maxSelected?: number;
  doneLabel?: string;
  removeLabel?: (label: string) => string;
}

export function useMultiSelection(
  props: MultiSelectOptions & Pick<OptionListProps, "options">,
) {
  const { current, change, reset } = useFieldValue<readonly string[]>(
    props,
    [],
  );
  const [cached, setCached] = useState<readonly SelectOption[]>([]);
  const values = Array.from(new Set(current));
  const visible = values.map(
    (value) =>
      props.options.find((o) => o.value === value) ??
      cached.find((o) => o.value === value) ?? { value, label: value },
  );
  const limit = props.maxSelected ?? Infinity;
  const selected = (o: SelectOption) => values.includes(o.value);
  const unavailable = (o: SelectOption) =>
    !!o.disabled || (!selected(o) && values.length >= limit);
  function toggle(o: SelectOption) {
    if (unavailable(o)) return;
    if (selected(o)) change(values.filter((v) => v !== o.value));
    else {
      setCached([...visible, o]);
      change([...values, o.value]);
    }
  }
  function clear() {
    change(visible.filter((o) => o.disabled).map((o) => o.value));
  }
  return { values, visible, toggle, selected, unavailable, clear, reset };
}

export type DateRange = { start: string | null; end: string | null };
export interface DateRangeOptions extends ValueProps<DateRange> {
  label: string;
  startLabel?: string;
  endLabel?: string;
  min?: string;
  max?: string;
  locale?: string;
  defaultMonth?: string;
  disabled?: boolean;
  clearable?: boolean;
  clearLabel?: string;
  error?: string | undefined;
  helperText?: string;
}
export function useDateRange(props: DateRangeOptions) {
  const model = useFieldValue<DateRange>(props, { start: null, end: null });
  const { start, end } = model.current;
  const common = {
    ...(props.disabled === undefined ? {} : { disabled: props.disabled }),
    ...(props.max ? { max: props.max } : {}),
    ...(props.locale ? { locale: props.locale } : {}),
  };
  const first = {
    ...common,
    ...(props.min ? { min: props.min } : {}),
    ...(props.defaultMonth ? { defaultMonth: props.defaultMonth } : {}),
    label: props.startLabel ?? "Start date",
    value: start,
    onValueChange: (date: string) =>
      model.change({ start: date, end: end && date <= end ? end : null }),
  };
  const min = start && (!props.min || start > props.min) ? start : props.min;
  const month = start ?? props.defaultMonth;
  const last = {
    ...common,
    ...(month ? { defaultMonth: month } : {}),
    ...(min ? { min } : {}),
    label: props.endLabel ?? "End date",
    value: end,
    onValueChange: (date: string) => {
      if (!min || date >= min) model.change({ start, end: date });
    },
  };
  return {
    first,
    last,
    start,
    end,
    reset: model.reset,
    clear: () => model.change({ start: null, end: null }),
  };
}

export interface ErrorSummaryProps {
  items: readonly { name: string; message: string; focus: () => void }[];
  title?: string;
}
