import type { ChangeEvent } from "react";
import type { FormField } from "./types.js";

export interface WebFieldOptions {
  id: string;
  hintId?: string;
  errorId?: string;
}

function bind<Value>(
  field: FormField<Value>,
  { id, hintId, errorId }: WebFieldOptions,
) {
  const describedBy = [hintId, field.error ? errorId : undefined]
    .filter(Boolean)
    .join(" ");
  return {
    id,
    name: field.name,
    ref: field.setFocusTarget,
    onBlur: field.blur,
    ...(field.error ? { "aria-invalid": true as const } : {}),
    ...(describedBy ? { "aria-describedby": describedBy } : {}),
  };
}

export function bindTextField(
  field: FormField<string>,
  options: WebFieldOptions,
) {
  return {
    ...bind(field, options),
    value: field.value,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      field.setValue(event.currentTarget.value),
  };
}

export function bindToggleField(
  field: FormField<boolean>,
  options: WebFieldOptions,
) {
  return {
    ...bind(field, options),
    checked: field.value,
    onChange: (event: ChangeEvent<HTMLInputElement>) =>
      field.setValue(event.currentTarget.checked, { touch: true }),
  };
}
