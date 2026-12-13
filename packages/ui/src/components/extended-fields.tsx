import clsx from "clsx";
import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import type { ComponentPropsWithoutRef, DragEvent } from "react";
import { Button } from "./button.js";
import { Input } from "./fields.js";
import type { InputProps } from "./fields.js";
import styles from "../styles/extended.module.css";

export interface SliderProps extends Omit<
  ComponentPropsWithoutRef<"input">,
  "type"
> {
  onValueChange?: (value: number) => void;
}

export const Slider = /* @__PURE__ */ forwardRef<HTMLInputElement, SliderProps>(
  function Slider({ className, onChange, onValueChange, ...props }, ref) {
    return (
      <input
        {...props}
        ref={ref}
        type="range"
        className={clsx(styles.slider, className)}
        onChange={(event) => {
          onValueChange?.(event.currentTarget.valueAsNumber);
          onChange?.(event);
        }}
      />
    );
  },
);

export interface SearchInputProps extends Omit<
  InputProps,
  "type" | "endAdornment" | "value" | "defaultValue" | "onChange"
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  clearLabel?: string;
}

export const SearchInput = /* @__PURE__ */ forwardRef<
  HTMLInputElement,
  SearchInputProps
>(function SearchInput(
  {
    value,
    defaultValue = "",
    onValueChange,
    clearLabel = "Clear search",
    disabled,
    readOnly,
    className,
    ...props
  },
  ref,
) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!, []);
  useEffect(() => {
    const form = input.current?.form;
    if (value !== undefined || !form) return;
    function reset(event: Event) {
      queueMicrotask(() => {
        if (!event.defaultPrevented) setInternal(defaultValue);
      });
    }
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, [defaultValue, props.form, value]);
  function change(next: string) {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  }

  return (
    <span
      className={clsx(
        styles.search,
        current && !disabled && !readOnly && styles.searchHasClear,
      )}
    >
      <Input
        {...props}
        ref={input}
        type="search"
        endAdornment={
          current &&
          !disabled &&
          !readOnly && (
            <Button
              size="sm"
              variant="ghost"
              tone="neutral"
              className={styles.searchClear}
              aria-label={clearLabel}
              onClick={() => {
                change("");
                input.current?.focus();
              }}
            >
              <span aria-hidden="true">×</span>
            </Button>
          )
        }
        value={current}
        {...(disabled === undefined ? {} : { disabled })}
        {...(readOnly === undefined ? {} : { readOnly })}
        className={clsx(styles.searchField, className)}
        onChange={(event) => change(event.currentTarget.value)}
      />
    </span>
  );
});

export interface FileUploadProps extends Omit<
  ComponentPropsWithoutRef<"input">,
  "type" | "onChange" | "value" | "defaultValue" | "children"
> {
  dropHint?: string;
  onFilesChange?: (files: File[]) => void;
  onFilesRejected?: (files: File[]) => void;
}

function acceptsFile(file: File, accept: string) {
  const patterns = accept
    .toLowerCase()
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
  const type = file.type.toLowerCase();
  const name = file.name.toLowerCase();
  return (
    patterns.length === 0 ||
    patterns.some((pattern) => {
      if (pattern.startsWith(".")) return name.endsWith(pattern);
      if (pattern.endsWith("/*")) return type.startsWith(pattern.slice(0, -1));
      return type === pattern;
    })
  );
}

export const FileUpload = /* @__PURE__ */ forwardRef<
  HTMLInputElement,
  FileUploadProps
>(function FileUpload(
  {
    accept = "",
    multiple,
    disabled,
    dropHint = "Drop files here or choose files.",
    onFilesChange,
    onFilesRejected,
    className,
    "aria-describedby": describedBy,
    ...props
  },
  ref,
) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!, []);
  const hintId = useId();
  const depth = useRef(0);
  const [dragging, setDragging] = useState(false);

  function select(files: FileList, fromDrop: boolean) {
    const accepted: File[] = [];
    const rejected: File[] = [];
    for (const file of Array.from(files)) {
      if ((multiple || accepted.length === 0) && acceptsFile(file, accept))
        accepted.push(file);
      else rejected.push(file);
    }
    if (input.current && (fromDrop || rejected.length)) {
      const transfer = new DataTransfer();
      for (const file of accepted) transfer.items.add(file);
      input.current.files = transfer.files;
    }
    onFilesChange?.(accepted);
    if (rejected.length) onFilesRejected?.(rejected);
  }

  function hasFiles(event: DragEvent<HTMLDivElement>) {
    return event.dataTransfer.types.includes("Files");
  }

  return (
    <div
      className={clsx(
        styles.dropZone,
        dragging && !disabled && styles.dragging,
        className,
      )}
      onDragEnter={(event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        depth.current += 1;
        setDragging(true);
      }}
      onDragLeave={() => {
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0) setDragging(false);
      }}
      onDragOver={(event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = disabled ? "none" : "copy";
      }}
      onDrop={(event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        depth.current = 0;
        setDragging(false);
        if (!disabled) select(event.dataTransfer.files, true);
      }}
    >
      {dropHint && (
        <span id={hintId} className={styles.dropHint}>
          {dropHint}
        </span>
      )}
      <input
        {...props}
        ref={input}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className={styles.fileInput}
        aria-describedby={
          [describedBy, dropHint && hintId].filter(Boolean).join(" ") ||
          undefined
        }
        onChange={(event) => {
          if (event.currentTarget.files)
            select(event.currentTarget.files, false);
        }}
      />
    </div>
  );
});
