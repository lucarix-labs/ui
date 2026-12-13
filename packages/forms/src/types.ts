export type FieldName<Values extends object> = Extract<keyof Values, string>;

export interface FormErrors<Values extends object> {
  readonly fields?: Partial<Record<FieldName<Values>, string>>;
  readonly form?: string;
}

export interface FormContext {
  readonly signal: AbortSignal;
}

type MaybePromise<Value> = Value | Promise<Value>;

export type FormValidator<Values extends object> = (
  values: Readonly<Values>,
  context: FormContext,
) => MaybePromise<FormErrors<Values> | void>;

export type FormSubmitter<Values extends object> = FormValidator<Values>;

export type FieldRules<Values extends object> = {
  [Name in FieldName<Values>]?: (
    value: Values[Name],
    values: Readonly<Values>,
    context: FormContext,
  ) => MaybePromise<string | undefined | void>;
};

export type FormStatus =
  "idle" | "submitting" | "invalid" | "success" | "failed";
export type SubmitResult =
  "busy" | "cancelled" | "invalid" | "success" | "failed";

export interface FormStep<Values extends object> {
  id: string;
  label: string;
  fields: readonly FieldName<Values>[];
  when?: (values: Readonly<Values>) => boolean;
}

export type FieldConditions<Values extends object> = {
  [Name in FieldName<Values>]?: (values: Readonly<Values>) => boolean;
};

export interface UseFormOptions<Values extends object> {
  initialValues: Values;
  steps?: readonly FormStep<Values>[];
  visibleWhen?: FieldConditions<Values>;
  rules?: FieldRules<Values>;
  validate?: FormValidator<Values>;
  mode?: "submit" | "blur" | "change";
  validationErrorMessage?: string;
  submitErrorMessage?: string;
}

export interface FocusTarget {
  focus(): void;
}

export interface SetFieldOptions {
  touch?: boolean;
}

export interface FormField<Value> {
  readonly name: string;
  readonly value: Value;
  readonly error: string | undefined;
  readonly touched: boolean;
  readonly dirty: boolean;
  setValue(value: Value, options?: SetFieldOptions): void;
  updateValue(
    update: (previous: Value) => Value,
    options?: SetFieldOptions,
  ): void;
  blur(): void;
  setFocusTarget(target: FocusTarget | null): void;
}

export interface FormController<Values extends object> {
  readonly values: Readonly<Values>;
  readonly errors: FormErrors<Values>;
  readonly status: FormStatus;
  readonly step: FormStep<Values> | undefined;
  readonly stepIndex: number;
  readonly stepCount: number;
  readonly isLastStep: boolean;
  readonly summary: readonly {
    name: FieldName<Values>;
    message: string;
    focus: () => void;
  }[];
  isVisible(name: FieldName<Values>): boolean;
  nextStep(): Promise<boolean>;
  previousStep(): void;
  readonly submitCount: number;
  readonly isDirty: boolean;
  readonly isValidating: boolean;
  readonly isSubmitting: boolean;
  field<Name extends FieldName<Values>>(name: Name): FormField<Values[Name]>;
  focus(name: FieldName<Values>): void;
  validate(): Promise<FormErrors<Values> | null>;
  submit(save: FormSubmitter<Values>): Promise<SubmitResult>;
  reset(values?: Values): void;
}
