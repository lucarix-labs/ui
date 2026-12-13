import { useEffect } from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import type { FieldPresentation } from "@lucarix/hooks";
import styles from "../styles/fields.module.css";

export function useFormReset(
  target: RefObject<{ form: HTMLFormElement | null } | null>,
  reset: () => void,
) {
  useEffect(() => {
    const form = target.current?.form;
    if (!form) return;
    function handleReset(event: Event) {
      queueMicrotask(() => {
        if (!event.defaultPrevented) reset();
      });
    }
    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  });
}

export function describe(
  id: string,
  existing: string | undefined,
  hint: string | undefined,
  error: string | undefined,
  count?: string,
) {
  return (
    [
      existing,
      hint && id + "-hint",
      error && id + "-error",
      count && id + "-count",
    ]
      .filter(Boolean)
      .join(" ") || undefined
  );
}

export function accent(color?: string) {
  return color
    ? ({
        "--lucarix-color-primary": color,
        "--lucarix-color-focus-ring": color,
      } as CSSProperties)
    : undefined;
}

export function FieldFrame({
  id,
  field,
  error,
  count,
  children,
  required,
  endAdornment,
  reserveErrorSpace,
  standalone,
}: {
  endAdornment?: ReactNode;
  reserveErrorSpace?: boolean | undefined;
  standalone?: boolean;
  id: string;
  field: FieldPresentation;
  error?: string | undefined;
  count?: string | undefined;
  children: ReactNode;
  required?: boolean | undefined;
}) {
  const { label, labelPlacement, helperText, accentColor } = field;
  const bare =
    !reserveErrorSpace &&
    !label &&
    !helperText &&
    !error &&
    !count &&
    !accentColor;
  if (bare && standalone && endAdornment === undefined) return <>{children}</>;
  const inside = label && labelPlacement === "inside";
  const title = label && (
    <label className={styles.caption} htmlFor={id}>
      {label}
      {required && (
        <span aria-hidden="true" className={styles.required}>
          {" "}
          *
        </span>
      )}
    </label>
  );
  const body =
    endAdornment !== undefined ? (
      <span className={styles.withEnd}>
        {children}
        {endAdornment}
      </span>
    ) : (
      children
    );
  return (
    <span
      className={bare ? styles.bare : styles.frame}
      style={accent(accentColor)}
    >
      <span className={inside ? styles.inset : styles.bare}>
        {title}
        {body}
      </span>
      {(helperText || count) && (
        <span className={styles.hints}>
          {helperText && <span id={id + "-hint"}>{helperText}</span>}
          {count && (
            <span className={styles.count} id={id + "-count"}>
              {count}
            </span>
          )}
        </span>
      )}
      {reserveErrorSpace && !error && (
        <span aria-hidden="true" className={styles.reserve} />
      )}
      {error && (
        <span role="alert" id={id + "-error"} className={styles.error}>
          {error}
        </span>
      )}
    </span>
  );
}
