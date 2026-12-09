import type { FormField } from "./types.js";

export interface NativeFieldOptions {
  label: string;
  hint?: string;
}

function accessibility<Value>(
  field: FormField<Value>,
  { label, hint }: NativeFieldOptions,
) {
  const description = [hint, field.error].filter(Boolean).join(". ");
  return {
    accessibilityLabel: label,
    ...(description ? { accessibilityHint: description } : {}),
  };
}

export function bindTextField(
  field: FormField<string>,
  options: NativeFieldOptions,
) {
  return {
    ...accessibility(field, options),
    value: field.value,
    onChangeText: (text: string) => field.setValue(text),
    onBlur: field.blur,
    ref: field.setFocusTarget,
  };
}

export function bindToggleField(
  field: FormField<boolean>,
  options: NativeFieldOptions,
) {
  return {
    ...accessibility(field, options),
    value: field.value,
    onValueChange: (value: boolean) => field.setValue(value, { touch: true }),
  };
}
