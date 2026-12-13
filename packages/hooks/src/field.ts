import { useState } from "react";

export interface FieldPresentation {
  label?: string | undefined;
  labelPlacement?: "outside" | "inside" | undefined;
  helperText?: string | undefined;
  error?: string | undefined;
  accentColor?: string | undefined;
}

export interface TextRules {
  required?: boolean | undefined;
  type?: string | undefined;
  minLength?: number | undefined;
  maxLength?: number | undefined;
  messages?:
    | Partial<Record<"required" | "email" | "minLength" | "maxLength", string>>
    | undefined;
  validate?: ((value: string) => string | undefined) | undefined;
}

export interface TextFieldOptions extends FieldPresentation {
  validateOn?: "blur" | "change" | "manual" | undefined;
  messages?: TextRules["messages"];
  validate?: TextRules["validate"];
  reserveErrorSpace?: boolean | undefined;
  showCount?: boolean | undefined;
  onValueChange?: ((value: string) => void) | undefined;
}

// HTML's email syntax accepts local domain names. Syntax never proves deliverability.
const email =
  /^[a-z\d.!#$%&'*+/=?^_`{|}~-]+@[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?)*$/i;

export function textRule(rules: TextRules) {
  return (value: string) => {
    const { messages, minLength, maxLength } = rules;
    if (rules.required && !value.trim())
      return messages?.required ?? "This field is required.";
    if (value && rules.type === "email" && !email.test(value))
      return messages?.email ?? "Enter an email address like name@example.com.";
    if (value && minLength != null && value.length < minLength)
      return messages?.minLength ?? `Enter at least ${minLength} characters.`;
    if (maxLength != null && value.length > maxLength)
      return messages?.maxLength ?? `Use no more than ${maxLength} characters.`;
    return rules.validate?.(value);
  };
}

export function useFieldFeedback(
  value: string | undefined,
  initial: string,
  rules: TextRules,
  { error, validateOn = "blur", showCount, onValueChange }: TextFieldOptions,
) {
  const [local, setLocal] = useState(initial);
  const [touched, setTouched] = useState(false);
  const current = value ?? local;
  const invalid =
    validateOn === "manual" ? undefined : textRule(rules)(current);
  return {
    invalid,
    error: error || (touched ? invalid : undefined),
    count: showCount
      ? rules.maxLength == null
        ? String(current.length)
        : current.length + " / " + rules.maxLength
      : undefined,
    change(next: string) {
      if (value === undefined) setLocal(next);
      if (validateOn === "change") setTouched(true);
      onValueChange?.(next);
    },
    blur(actual?: string) {
      if (value === undefined && actual !== undefined) setLocal(actual);
      setTouched(true);
    },
    reset() {
      setLocal(initial);
      setTouched(false);
    },
  };
}
