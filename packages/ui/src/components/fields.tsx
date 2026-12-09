import clsx from "clsx";
import { forwardRef } from "react";
import type { ComponentPropsWithoutRef } from "react";
import type { ControlSizeProps } from "./types.js";
import styles from "../styles/foundation.module.css";

export interface InputProps
  extends Omit<ComponentPropsWithoutRef<"input">, "size">, ControlSizeProps {}

export const Input = /* @__PURE__ */ forwardRef<HTMLInputElement, InputProps>(
  function Input({ size = "md", className, ...props }, ref) {
    return (
      <input
        {...props}
        ref={ref}
        data-size={size}
        className={clsx(styles.field, className)}
      />
    );
  },
);

export interface TextareaProps
  extends ComponentPropsWithoutRef<"textarea">, ControlSizeProps {}

export const Textarea = /* @__PURE__ */ forwardRef<
  HTMLTextAreaElement,
  TextareaProps
>(function Textarea({ rows = 3, size = "md", className, ...props }, ref) {
  return (
    <textarea
      {...props}
      ref={ref}
      rows={rows}
      data-size={size}
      className={clsx(styles.field, styles.textarea, className)}
    />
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
  ControlSizeProps;
export type CheckboxProps = ChoiceProps;
export type RadioProps = ChoiceProps;
export type SwitchProps = Omit<ChoiceProps, "role">;

export const Checkbox = /* @__PURE__ */ forwardRef<
  HTMLInputElement,
  CheckboxProps
>(function Checkbox({ size = "md", className, ...props }, ref) {
  return (
    <input
      {...props}
      ref={ref}
      type="checkbox"
      data-size={size}
      className={clsx(styles.choice, className)}
    />
  );
});

export const Radio = /* @__PURE__ */ forwardRef<HTMLInputElement, RadioProps>(
  function Radio({ size = "md", className, ...props }, ref) {
    return (
      <input
        {...props}
        ref={ref}
        type="radio"
        data-size={size}
        className={clsx(styles.choice, className)}
      />
    );
  },
);

export const Switch = /* @__PURE__ */ forwardRef<HTMLInputElement, SwitchProps>(
  function Switch({ size = "md", className, ...props }, ref) {
    return (
      <span data-size={size} className={styles.switch}>
        <input
          {...props}
          ref={ref}
          type="checkbox"
          role="switch"
          className={clsx(styles.switchInput, className)}
        />
        <span aria-hidden="true" className={styles.switchTrack} />
      </span>
    );
  },
);

export interface SelectProps
  extends Omit<ComponentPropsWithoutRef<"select">, "size">, ControlSizeProps {
  placeholder?: string;
}

export const Select = /* @__PURE__ */ forwardRef<
  HTMLSelectElement,
  SelectProps
>(function Select(
  {
    size = "md",
    placeholder,
    value,
    defaultValue,
    multiple,
    className,
    children,
    ...props
  },
  ref,
) {
  const showPlaceholder = !multiple && placeholder !== undefined;

  return (
    <span className={styles.selectShell} data-multiple={multiple || undefined}>
      <select
        {...props}
        ref={ref}
        data-size={size}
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
  );
});
