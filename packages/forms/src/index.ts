export { useForm } from "./use-form.js";
export { fieldArray } from "./field-array.js";
export type { FieldArray } from "./field-array.js";
export type * from "./types.js";
import type { FormField } from "./types.js";

/** Bind a Lucarix Input or Textarea on either platform. The form owns validation. */
export function bindInput(field: FormField<string>) {
  return {
    value: field.value,
    onValueChange: field.setValue,
    onBlur: field.blur,
    ref: field.setFocusTarget,
    error: field.error,
    validateOn: "manual" as const,
  };
}

/** A picker returns null when cleared. Touch the field when the user makes a choice. */
export function bindSelect(field: FormField<string | null>) {
  return {
    value: field.value,
    ref: field.setFocusTarget,
    error: field.error,
    onValueChange: (value: string | null) =>
      field.setValue(value, { touch: true }),
  };
}

/** Multi-select choices are committed immediately on both platforms. */
export function bindMultiSelect(field: FormField<readonly string[]>) {
  return {
    value: field.value,
    ref: field.setFocusTarget,
    error: field.error,
    onValueChange: (value: readonly string[]) =>
      field.setValue(value, { touch: true }),
  };
}
