import { useEffect, useRef, useState } from "react";
import type {
  FieldName,
  FocusTarget,
  FormController,
  FormErrors,
  FormField,
  FormStatus,
  FormSubmitter,
  SetFieldOptions,
  SubmitResult,
  UseFormOptions,
} from "./types.js";

interface Snapshot<Values extends object> {
  baseline: Values;
  values: Values;
  errors: FormErrors<Values>;
  touched: Partial<Record<FieldName<Values>, boolean>>;
  status: FormStatus;
  submitCount: number;
  isValidating: boolean;
}

function initialSnapshot<Values extends object>(
  values: Values,
): Snapshot<Values> {
  const snapshot = { ...values };
  return {
    baseline: snapshot,
    values: snapshot,
    errors: {},
    touched: {},
    status: "idle",
    submitCount: 0,
    isValidating: false,
  };
}

function sameValue(left: unknown, right: unknown) {
  if (Object.is(left, right)) return true;
  return (
    Array.isArray(left) &&
    Array.isArray(right) &&
    left.length === right.length &&
    left.every((value, index) => Object.is(value, right[index]))
  );
}

function hasErrors<Values extends object>(errors: FormErrors<Values>) {
  return Boolean(
    errors.form || Object.values(errors.fields ?? {}).some(Boolean),
  );
}

function fieldError<Values extends object>(
  errors: FormErrors<Values>,
  name: FieldName<Values>,
) {
  const fields = errors.fields;
  return fields && Object.prototype.hasOwnProperty.call(fields, name)
    ? fields[name]
    : undefined;
}

export function useForm<Values extends object>({
  initialValues,
  validate: validator,
  mode = "blur",
  validationErrorMessage = "Validation could not complete. Try again.",
  submitErrorMessage = "Saving failed. Try again.",
}: UseFormOptions<Values>): FormController<Values> {
  const [state, setState] = useState(() => initialSnapshot(initialValues));
  const current = useRef(state);
  const validation = useRef<AbortController | null>(null);
  const submission = useRef<AbortController | null>(null);
  const focusTargets = useRef(new Map<FieldName<Values>, FocusTarget>());

  function update(patch: Partial<Snapshot<Values>>) {
    const next = { ...current.current, ...patch };
    current.current = next;
    setState(next);
  }

  useEffect(
    () => () => {
      validation.current?.abort();
      validation.current = null;
      submission.current?.abort();
      submission.current = null;
    },
    [],
  );

  function stopValidation() {
    validation.current?.abort();
    validation.current = null;
  }

  async function validateSnapshot(
    values: Values,
  ): Promise<FormErrors<Values> | null> {
    stopValidation();
    if (!validator) {
      const errors: FormErrors<Values> = {};
      update({ errors, isValidating: false });
      return errors;
    }
    const controller = new AbortController();
    validation.current = controller;
    update({ isValidating: true });
    let errors: FormErrors<Values>;
    try {
      errors = (await validator(values, { signal: controller.signal })) ?? {};
    } catch {
      errors = { form: validationErrorMessage };
    }
    if (validation.current !== controller || current.current.values !== values)
      return null;
    validation.current = null;
    update({ errors, isValidating: false });
    return errors;
  }

  function change<Name extends FieldName<Values>>(
    name: Name,
    value: Values[Name],
    options?: SetFieldOptions,
  ) {
    const previous = current.current;
    const changed = !Object.is(previous.values[name], value);
    const touch = options?.touch && previous.touched[name] !== true;
    if (!changed && !touch) return;

    const touched = touch
      ? { ...previous.touched, [name]: true }
      : previous.touched;
    const values = changed
      ? { ...previous.values, [name]: value }
      : previous.values;
    if (changed) {
      stopValidation();
      const fields: NonNullable<FormErrors<Values>["fields"]> = {
        ...previous.errors.fields,
      };
      delete fields[name];
      update({
        values,
        touched,
        errors: { fields },
        isValidating: false,
        status: submission.current ? "submitting" : "idle",
      });
    } else {
      update({ touched });
    }
    if (
      mode === "change" ||
      (mode === "blur" && touched[name] === true) ||
      previous.submitCount > 0
    ) {
      void validateSnapshot(values);
    }
  }

  function blur(name: FieldName<Values>) {
    if (current.current.touched[name] !== true) {
      update({ touched: { ...current.current.touched, [name]: true } });
    }
    if (mode === "blur" && current.current.submitCount === 0)
      void validateSnapshot(current.current.values);
  }

  function focus(name: FieldName<Values>) {
    focusTargets.current.get(name)?.focus();
  }

  function focusError(errors: FormErrors<Values>) {
    for (const [name, target] of focusTargets.current) {
      if (fieldError(errors, name)) {
        target.focus();
        break;
      }
    }
  }

  async function submit(save: FormSubmitter<Values>): Promise<SubmitResult> {
    if (submission.current) return "busy";
    const controller = new AbortController();
    const snapshot = current.current.values;
    submission.current = controller;
    update({
      status: "submitting",
      submitCount: current.current.submitCount + 1,
    });
    const isCurrent = () =>
      submission.current === controller && current.current.values === snapshot;
    try {
      const errors = await validateSnapshot(snapshot);
      if (!errors || !isCurrent()) return "cancelled";
      if (hasErrors(errors)) {
        update({ status: "invalid" });
        focusError(errors);
        return "invalid";
      }

      const response = await save(snapshot, { signal: controller.signal });
      if (!isCurrent()) return "cancelled";
      if (response && hasErrors(response)) {
        update({ status: "invalid", errors: response });
        focusError(response);
        return "invalid";
      }
      update({ status: "success", errors: {} });
      return "success";
    } catch {
      if (!isCurrent()) return "cancelled";
      update({ status: "failed", errors: { form: submitErrorMessage } });
      return "failed";
    } finally {
      if (submission.current === controller) {
        submission.current = null;
        if (current.current.status === "submitting") update({ status: "idle" });
      }
    }
  }

  function reset(values?: Values) {
    stopValidation();
    submission.current?.abort();
    submission.current = null;
    update(initialSnapshot(values ?? current.current.baseline));
  }

  function field<Name extends FieldName<Values>>(
    name: Name,
  ): FormField<Values[Name]> {
    const touched = state.touched[name] === true;
    return {
      name,
      value: state.values[name],
      touched,
      dirty: !sameValue(state.values[name], state.baseline[name]),
      error:
        touched || state.submitCount
          ? fieldError(state.errors, name)
          : undefined,
      setValue: (value, options) => change(name, value, options),
      updateValue: (updater, options) =>
        change(name, updater(current.current.values[name]), options),
      blur: () => blur(name),
      setFocusTarget: (target) => {
        if (target) focusTargets.current.set(name, target);
        else focusTargets.current.delete(name);
      },
    };
  }

  const names = Object.keys(state.values) as FieldName<Values>[];
  return {
    values: state.values,
    errors: state.errors,
    status: state.status,
    submitCount: state.submitCount,
    isValidating: state.isValidating,
    isSubmitting: state.status === "submitting",
    isDirty: names.some(
      (name) => !sameValue(state.values[name], state.baseline[name]),
    ),
    field,
    focus,
    submit,
    reset,
    validate: () =>
      submission.current
        ? Promise.resolve(null)
        : validateSnapshot(current.current.values),
  };
}
