import { useEffect, useRef, useState } from "react";
import type {
  FieldName,
  FocusTarget,
  FormController,
  FormErrors,
  FormField,
  FormStatus,
  FormStep,
  FormSubmitter,
  SetFieldOptions,
  SubmitResult,
  UseFormOptions,
} from "./types.js";

interface Snapshot<Values extends object> {
  baseline: Values;
  stepId: string | undefined;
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
    stepId: undefined,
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
  steps = [],
  visibleWhen,
  rules,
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

  const pendingFocus = useRef<FieldName<Values> | null>(null);
  const allNames = Object.keys(state.values) as FieldName<Values>[];
  function visible(name: FieldName<Values>, values: Values) {
    if (visibleWhen?.[name]?.(values) === false) return false;
    const owners = steps.filter((step) => step.fields.includes(name));
    return (
      !owners.length || owners.some((step) => step.when?.(values) !== false)
    );
  }
  const activeSteps = steps.filter(
    (step) => step.when?.(state.values) !== false,
  );
  const stepIndex = Math.max(
    0,
    activeSteps.findIndex((s) => s.id === state.stepId),
  );
  const step = activeSteps[stepIndex];
  const isVisible = (name: FieldName<Values>) => visible(name, state.values);
  useEffect(() => {
    const name = pendingFocus.current;
    if (name !== null) {
      pendingFocus.current = null;
      focusTargets.current.get(name)?.focus();
    }
  }, [state.stepId]);
  function filterErrors(
    errors: FormErrors<Values>,
    values: Values,
    scope?: FormStep<Values>,
  ) {
    if (!errors.fields) return errors;
    const fields = { ...errors.fields };
    for (const name of Object.keys(fields) as FieldName<Values>[]) {
      if (!visible(name, values) || (scope && !scope.fields.includes(name)))
        delete fields[name];
    }
    return { ...errors, fields };
  }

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
    scope?: FormStep<Values>,
  ): Promise<FormErrors<Values> | null> {
    stopValidation();
    if (!validator && !rules) {
      const errors: FormErrors<Values> = {};
      update({ errors, isValidating: false });
      return errors;
    }
    const controller = new AbortController();
    validation.current = controller;
    update({ isValidating: true });
    let errors: FormErrors<Values>;
    try {
      const context = { signal: controller.signal };
      if (rules) {
        const names = (Object.keys(rules) as FieldName<Values>[]).filter(
          (name) =>
            visible(name, values) && (!scope || scope.fields.includes(name)),
        );
        const messages = await Promise.all(
          names.map((name) => rules[name]?.(values[name], values, context)),
        );
        if (context.signal.aborted) return null;
        const fields: NonNullable<FormErrors<Values>["fields"]> = {};
        names.forEach((name, index) => {
          const message = messages[index];
          if (message) fields[name] = message;
        });
        errors = Object.keys(fields).length ? { fields } : {};
      } else errors = {};
      if (validator && !scope) {
        const extra = await validator(values, context);
        if (extra)
          errors = errors.fields
            ? { ...extra, fields: { ...extra.fields, ...errors.fields } }
            : extra;
      }
    } catch {
      errors = { form: validationErrorMessage };
    }
    if (validation.current !== controller || current.current.values !== values)
      return null;
    validation.current = null;
    errors = filterErrors(errors, values, scope);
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
    const touch =
      (options?.touch ?? mode === "change") && previous.touched[name] !== true;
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
        errors: filterErrors({ fields }, values),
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
      void validateSnapshot(values, previous.submitCount ? undefined : step);
    }
  }

  function blur(name: FieldName<Values>) {
    if (current.current.touched[name] !== true) {
      update({ touched: { ...current.current.touched, [name]: true } });
    }
    if (mode === "blur" && current.current.submitCount === 0)
      void validateSnapshot(current.current.values, step);
  }

  function focus(name: FieldName<Values>) {
    if (!isVisible(name)) return;
    const owner = activeSteps.find((candidate) =>
      candidate.fields.includes(name),
    );
    if (owner && owner.id !== step?.id) {
      pendingFocus.current = name;
      update({ stepId: owner.id });
    } else focusTargets.current.get(name)?.focus();
  }

  const ordered = Array.from(
    new Set([...activeSteps.flatMap((s) => s.fields), ...allNames]),
  );
  function focusError(errors: FormErrors<Values>) {
    const order = steps.length
      ? ordered
      : Array.from(focusTargets.current.keys());
    const name = order.find((key) => !!fieldError(errors, key));
    if (name) focus(name);
  }

  async function nextStep() {
    const next = activeSteps[stepIndex + 1];
    if (!next || !step || submission.current) return false;
    const snapshot = current.current;
    const touched = { ...snapshot.touched };
    for (const name of step.fields)
      if (visible(name, snapshot.values)) touched[name] = true;
    update({ touched });
    const errors = await validateSnapshot(snapshot.values, step);
    if (
      !errors ||
      snapshot.values !== current.current.values ||
      snapshot.stepId !== current.current.stepId
    )
      return false;
    if (hasErrors(errors)) {
      focusError(errors);
      return false;
    }
    update({ stepId: next.id, status: "idle" });
    return true;
  }

  function previousStep() {
    const previous = activeSteps[stepIndex - 1];
    if (!previous || submission.current) return;
    stopValidation();
    update({ stepId: previous.id, isValidating: false, status: "idle" });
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
      const responseErrors = response && filterErrors(response, snapshot);
      if (responseErrors && hasErrors(responseErrors)) {
        update({ status: "invalid", errors: responseErrors });
        focusError(responseErrors);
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
    pendingFocus.current = null;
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

  const summary = ordered.flatMap((name) => {
    const message = field(name).error;
    return message && isVisible(name)
      ? [{ name, message, focus: () => focus(name) }]
      : [];
  });
  return {
    step,
    stepIndex,
    stepCount: activeSteps.length,
    isLastStep: stepIndex >= activeSteps.length - 1,
    summary,
    nextStep,
    previousStep,
    isVisible,
    values: state.values,
    errors: state.errors,
    status: state.status,
    submitCount: state.submitCount,
    isValidating: state.isValidating,
    isSubmitting: state.status === "submitting",
    isDirty: allNames.some(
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
