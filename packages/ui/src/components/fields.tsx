import clsx from "clsx";
import {
  forwardRef,
  useId,
  useRef,
  useImperativeHandle,
  useEffect,
} from "react";
import type {
  ComponentPropsWithoutRef,
  ForwardedRef,
  ReactNode,
  ReactElement,
  RefAttributes,
} from "react";
import { useFieldFeedback } from "@lucarix/hooks";
import type { FieldPresentation, TextFieldOptions } from "@lucarix/hooks";
import type { ControlSizeProps } from "./types.js";
import { FieldFrame, accent, describe, useFormReset } from "./field-frame.js";
import { DataSelect } from "./data-select.js";
import type { DataSelectProps } from "./data-select.js";
import styles from "../styles/foundation.module.css";
export type { DataSelectProps } from "./data-select.js";
export type { SelectOption, OptionPage, CursorPage, OptionRequest } from "@lucarix/hooks";

export interface InputProps
  extends
    Omit<ComponentPropsWithoutRef<"input">, "size">,
    ControlSizeProps,
    TextFieldOptions {
  endAdornment?: ReactNode;
}
export interface TextareaProps
  extends
    ComponentPropsWithoutRef<"textarea">,
    ControlSizeProps,
    TextFieldOptions {
  endAdornment?: ReactNode;
}

type TextElement = HTMLInputElement | HTMLTextAreaElement;
function useTextControl<T extends TextElement>(
  all: InputProps | TextareaProps,
  ref: ForwardedRef<T>,
) {
  const {
    endAdornment,
    size = "md",
    className,
    label,
    labelPlacement,
    helperText,
    error,
    accentColor,
    validateOn,
    messages,
    validate,
    showCount,
    reserveErrorSpace,
    onValueChange,
    ...props
  } = all;
  const generated = useId();
  const id = props.id ?? generated;
  const node = useRef<T>(null);
  useImperativeHandle(ref, () => node.current!, []);
  const type = "type" in props && !props.multiple ? props.type : undefined;
  const rules = {
    type,
    required: props.required,
    minLength: props.minLength,
    maxLength: props.maxLength,
    messages,
    validate,
  };
  const feedback = useFieldFeedback(
    props.value === undefined ? undefined : String(props.value),
    String(props.defaultValue ?? ""),
    rules,
    { error, onValueChange, validateOn, showCount },
  );
  const issue = feedback.error;
  useFormReset(node, feedback.reset);
  useEffect(() => {
    const control = node.current;
    if (!control || validateOn === "manual") return;
    // Keep HTML submission aligned with custom and whitespace-only rules.
    if (
      !validate &&
      !props.required &&
      props.minLength == null &&
      props.maxLength == null
    )
      return;
    control.setCustomValidity(feedback.invalid ?? "");
    return () => control.setCustomValidity("");
  }, [
    feedback.invalid,
    validate,
    validateOn,
    props.required,
    props.minLength,
    props.maxLength,
  ]);
  return {
    frame: {
      id,
      endAdornment,
      reserveErrorSpace,
      standalone:
        !type &&
        !props.required &&
        !props.minLength &&
        !props.maxLength &&
        !validate &&
        validateOn !== "manual" &&
        !("error" in all),
      field: { label, labelPlacement, helperText, accentColor },
      error: issue,
      count: feedback.count,
      required: props.required,
    },
    attributes: {
      ...props,
      ref: node,
      id,
      "data-size": size,
      className: clsx(styles.field, className),
      "aria-describedby": describe(
        id,
        props["aria-describedby"],
        helperText,
        issue,
        feedback.count,
      ),
      "aria-invalid": issue ? true : props["aria-invalid"],
    },
    feedback,
  };
}

export const Input = /* @__PURE__ */ forwardRef<HTMLInputElement, InputProps>(
  function Input(props, ref) {
    const { frame, attributes, feedback } = useTextControl(props, ref);
    return (
      <FieldFrame {...frame}>
        <input
          {...(attributes as ComponentPropsWithoutRef<"input">)}
          ref={attributes.ref}
          onChange={(event) => {
            feedback.change(event.currentTarget.value);
            props.onChange?.(event);
          }}
          onBlur={(event) => {
            feedback.blur(event.currentTarget.value);
            props.onBlur?.(event);
          }}
          onInvalid={(event) => {
            feedback.blur(event.currentTarget.value);
            props.onInvalid?.(event);
          }}
        />
      </FieldFrame>
    );
  },
);

export const Textarea = /* @__PURE__ */ forwardRef<
  HTMLTextAreaElement,
  TextareaProps
>(function Textarea(props, ref) {
  const { frame, attributes, feedback } = useTextControl(props, ref);
  return (
    <FieldFrame {...frame}>
      <textarea
        {...(attributes as ComponentPropsWithoutRef<"textarea">)}
        ref={attributes.ref}
        rows={props.rows ?? 3}
        className={clsx(attributes.className, styles.textarea)}
        onChange={(event) => {
          feedback.change(event.currentTarget.value);
          props.onChange?.(event);
        }}
        onBlur={(event) => {
          feedback.blur(event.currentTarget.value);
          props.onBlur?.(event);
        }}
        onInvalid={(event) => {
          feedback.blur(event.currentTarget.value);
          props.onInvalid?.(event);
        }}
      />
    </FieldFrame>
  );
});

export interface LabelProps extends ComponentPropsWithoutRef<"label"> {
  required?: boolean;
}

export const Label = /* @__PURE__ */ forwardRef<HTMLLabelElement, LabelProps>(
  function Label({ required, className, children, ...props }, ref) {
    return (
      <label {...props} ref={ref} className={clsx(styles.label, className)}>
        {children}
        {required && (
          <span aria-hidden="true" className={styles.required}>
            {" "}
            *
          </span>
        )}
      </label>
    );
  },
);

type ChoiceProps = Omit<ComponentPropsWithoutRef<"input">, "size" | "type"> &
  ControlSizeProps & {
    label?: string;
    accentColor?: string;
    onCheckedChange?: (checked: boolean) => void;
  };
export type CheckboxProps = ChoiceProps;
export type RadioProps = ChoiceProps;
export type SwitchProps = Omit<ChoiceProps, "role">;

function choice(
  kind: "checkbox" | "radio" | "switch",
  {
    size = "md",
    label,
    accentColor,
    onCheckedChange,
    onChange,
    className,
    style,
    ...props
  }: ChoiceProps,
  ref: ForwardedRef<HTMLInputElement>,
) {
  const isSwitch = kind === "switch";
  const input = (
    <input
      {...props}
      ref={ref}
      type={kind === "radio" ? "radio" : "checkbox"}
      role={isSwitch ? "switch" : props.role}
      data-size={size}
      style={isSwitch ? style : { ...accent(accentColor), ...style }}
      onChange={(event) => {
        onCheckedChange?.(event.currentTarget.checked);
        onChange?.(event);
      }}
      className={clsx(isSwitch ? styles.switchInput : styles.choice, className)}
    />
  );
  const control = isSwitch ? (
    <span
      data-size={size}
      className={styles.switch}
      style={accent(accentColor)}
    >
      {input}
      <span aria-hidden="true" className={styles.switchTrack} />
    </span>
  ) : (
    input
  );
  return label ? (
    <label className={clsx(styles.label, styles.choiceLabel)}>
      {control}
      {label}
    </label>
  ) : (
    control
  );
}

export const Checkbox = /* @__PURE__ */ forwardRef<
  HTMLInputElement,
  CheckboxProps
>(function Checkbox(props, ref) {
  return choice("checkbox", props, ref);
});
export const Radio = /* @__PURE__ */ forwardRef<HTMLInputElement, RadioProps>(
  function Radio(props, ref) {
    return choice("radio", props, ref);
  },
);
export const Switch = /* @__PURE__ */ forwardRef<HTMLInputElement, SwitchProps>(
  function Switch(props, ref) {
    return choice("switch", props, ref);
  },
);

export interface PlainSelectProps
  extends
    Omit<ComponentPropsWithoutRef<"select">, "size">,
    ControlSizeProps,
    FieldPresentation {
  placeholder?: string;
}

const PlainSelect = /* @__PURE__ */ forwardRef<
  HTMLSelectElement,
  PlainSelectProps
>(function PlainSelect(
  {
    size = "md",
    placeholder,
    value,
    defaultValue,
    multiple,
    label,
    labelPlacement,
    helperText,
    error,
    accentColor,
    className,
    children,
    ...props
  },
  ref,
) {
  const generated = useId();
  const id = props.id ?? generated;
  const showPlaceholder = !multiple && placeholder !== undefined;

  return (
    <FieldFrame
      id={id}
      standalone
      field={{ label, labelPlacement, helperText, error, accentColor }}
      error={error}
      required={props.required}
    >
      <span
        className={styles.selectShell}
        data-multiple={multiple || undefined}
      >
        <select
          {...props}
          ref={ref}
          data-size={size}
          id={id}
          aria-invalid={error ? true : props["aria-invalid"]}
          aria-describedby={describe(
            id,
            props["aria-describedby"],
            helperText,
            error,
          )}
          multiple={multiple}
          value={value}
          defaultValue={
            defaultValue ??
            (value === undefined && showPlaceholder ? "" : undefined)
          }
          className={clsx(styles.field, styles.select, className)}
        >
          {showPlaceholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {children}
        </select>
      </span>
    </FieldFrame>
  );
});
export type SelectProps = PlainSelectProps | DataSelectProps;
export const Select = /* @__PURE__ */ forwardRef<
  HTMLSelectElement | HTMLButtonElement,
  SelectProps
>(function Select(props, ref) {
  if ("options" in props)
    return (
      <DataSelect {...props} ref={ref as ForwardedRef<HTMLButtonElement>} />
    );
  return (
    <PlainSelect {...props} ref={ref as ForwardedRef<HTMLSelectElement>} />
  );
}) as {
  (props: DataSelectProps & RefAttributes<HTMLButtonElement>): ReactElement;
  (props: PlainSelectProps & RefAttributes<HTMLSelectElement>): ReactElement;
};
