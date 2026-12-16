import {
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import type { AriaAttributes, KeyboardEvent } from "react";
import {
  useOptionList,
  useMultiSelection,
  type MultiSelectOptions,
} from "@lucarix/hooks";
import type {
  FieldPresentation,
  OptionListProps,
  SelectOption,
} from "@lucarix/hooks";
import clsx from "clsx";
import { Popover, PopoverContent, PopoverTrigger } from "./overlays.js";
import { Button } from "./button.js";
import { FieldFrame, accent, describe, useFormReset } from "./field-frame.js";
import type { ControlSizeProps } from "./types.js";
import common from "../styles/foundation.module.css";
import styles from "../styles/fields.module.css";

export interface DataSelectProps
  extends
    OptionListProps,
    FieldPresentation,
    ControlSizeProps,
    Pick<
      AriaAttributes,
      | "aria-label"
      | "aria-labelledby"
      | "aria-describedby"
      | "aria-invalid"
      | "aria-required"
    > {
  label: string;
  id?: string;
  name?: string;
  form?: string;
  className?: string;
  placeholder?: string;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  disabled?: boolean;
}

const SelectBase = /* @__PURE__ */ forwardRef<
  HTMLButtonElement,
  DataSelectProps & { multi?: MultiModel }
>(function SelectBase(props, ref) {
  const {
    label,
    multi,
    name,
    form,
    placeholder = "Choose an option",
    size = "md",
    defaultValue = null,
    value,
    onValueChange,
    disabled,
    searchable,
    error,
    helperText,
    accentColor,
  } = props;
  const generated = useId();
  const id = props.id ?? generated;
  const listId = generated + "-options";
  const [local, setLocal] = useState(defaultValue);
  const selected = value === undefined ? local : value;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listbox = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => trigger.current!, []);
  const list = useOptionList(props, selected, open && !disabled);
  function toggle(next: boolean) {
    setOpen(next);
    setActive(next ? selected : null);
    if (!next) list.search("");
  }
  useFormReset(trigger, () => {
    toggle(false);
    setLocal(defaultValue);
    multi?.reset();
  });
  const virtual = props.virtualized ?? list.items.length > 100;
  const height = Number.isFinite(props.optionHeight)
    ? Math.max(44, props.optionHeight!)
    : 48;
  const [scrollTop, setScrollTop] = useState(0);
  const start = Math.max(0, Math.floor(scrollTop / height) - 4);
  const end = Math.min(list.items.length, start + 24);
  const enabled = useMemo(
    () =>
      list.items.filter((item) => !(multi?.unavailable(item) ?? item.disabled)),
    [list.items, multi],
  );
  const current = useMemo(
    () => enabled.find((item) => item.value === active) ?? enabled[0],
    [enabled, active],
  );
  const activeIndex = useMemo(
    () => (current ? list.items.indexOf(current) : -1),
    [list.items, current],
  );
  const activeId = current ? listId + "-" + activeIndex : undefined;
  const indices = Array.from(
    { length: Math.max(0, end - start) },
    (_, i) => start + i,
  );
  // Keep aria-activedescendant mounted even while scrolling with a pointer.
  if (activeIndex >= 0 && (activeIndex < start || activeIndex >= end))
    indices.push(activeIndex);
  useEffect(() => {
    setScrollTop(0);
    if (listbox.current) listbox.current.scrollTop = 0;
  }, [open, list.page, list.query, virtual, height]);
  useEffect(() => {
    if (!open || !activeId) return;
    const box = listbox.current;
    if (virtual && box) {
      const top = activeIndex * height;
      if (top < box.scrollTop) box.scrollTop = top;
      else if (top + height > box.scrollTop + box.clientHeight)
        box.scrollTop = Math.max(0, top + height - box.clientHeight);
      setScrollTop(box.scrollTop);
    } else
      document.getElementById(activeId)?.scrollIntoView?.({ block: "nearest" });
  }, [activeId, activeIndex, open, list.page, list.query, virtual, height]);
  function pick(option: SelectOption | null) {
    if (disabled || option?.disabled) return;
    if (multi) {
      if (option) multi.toggle(option);
      else multi.clear();
      (input.current ?? listbox.current)?.focus();
      return;
    }
    const next = option?.value ?? null;
    if (option) list.remember(option);
    if (value === undefined) setLocal(next);
    toggle(false);
    if (next !== selected) onValueChange?.(next);
  }
  function page(n: number) {
    list.goTo(n);
    setActive(null);
    (input.current ?? listbox.current)?.focus();
  }
  function keydown(event: KeyboardEvent) {
    if (
      event.nativeEvent.isComposing ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    )
      return;
    const index = current ? enabled.indexOf(current) : -1;
    switch (event.key) {
      case "ArrowDown":
        setActive(
          enabled[Math.min(index + 1, enabled.length - 1)]?.value ?? null,
        );
        break;
      case "ArrowUp":
        setActive(enabled[Math.max(index - 1, 0)]?.value ?? null);
        break;
      case "Home":
        if (searchable) return;
        setActive(enabled[0]?.value ?? null);
        break;
      case "End":
        if (searchable) return;
        setActive(enabled[enabled.length - 1]?.value ?? null);
        break;
      case "PageDown":
        page(list.page + 1);
        break;
      case "PageUp":
        page(list.page - 1);
        break;
      case " ":
      case "Enter":
        if (event.key === " " && searchable) return;
        if (current) pick(current);
        break;
      default:
        return;
    }
    event.preventDefault();
  }
  function renderOption(item: SelectOption, index: number) {
    return (
      <div
        key={item.value}
        id={listId + "-" + index}
        role="option"
        aria-posinset={virtual ? index + 1 : undefined}
        aria-setsize={virtual ? list.items.length : undefined}
        style={
          virtual
            ? {
                position: "absolute",
                insetInline: 0,
                top: index * height,
                height,
                minBlockSize: 0,
              }
            : undefined
        }
        aria-selected={multi?.selected(item) ?? selected === item.value}
        aria-disabled={multi?.unavailable(item) ?? item.disabled}
        data-active={item === current || undefined}
        onPointerMove={() => {
          if (!(multi?.unavailable(item) ?? item.disabled))
            setActive(item.value);
        }}
        onClick={() => pick(item)}
      >
        {virtual ? (
          <span className={styles.optionLabel} title={item.label}>
            {item.label}
          </span>
        ) : (
          item.label
        )}
      </div>
    );
  }
  const searchLabel =
    props.searchPlaceholder ?? "Search " + label.toLowerCase();
  return (
    <FieldFrame id={id} field={props} error={error}>
      {name &&
        multi &&
        multi.values.map((v) => (
          <input
            type="hidden"
            name={name}
            form={form}
            value={v}
            key={v}
            disabled={disabled}
          />
        ))}
      {name && !multi && (
        <input
          type="hidden"
          name={name}
          form={form}
          value={selected ?? ""}
          disabled={disabled}
        />
      )}
      <Popover open={open && !disabled} onOpenChange={toggle}>
        <PopoverTrigger asChild>
          <button
            ref={trigger}
            type="button"
            role="combobox"
            aria-haspopup="dialog"
            id={id}
            form={form}
            disabled={disabled}
            data-size={size}
            data-empty={
              (multi ? !multi.values.length : !list.selected) || undefined
            }
            aria-required={props["aria-required"]}
            aria-label={props["aria-label"]}
            aria-labelledby={props["aria-labelledby"]}
            aria-invalid={error ? true : props["aria-invalid"]}
            aria-describedby={describe(
              id,
              props["aria-describedby"],
              helperText,
              error,
            )}
            className={clsx(common.field, styles.trigger, props.className)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                toggle(true);
              }
            }}
          >
            <span>
              {multi?.values.length
                ? multi.values.length + " selected"
                : (list.selected?.label ?? placeholder)}
            </span>
          </button>
        </PopoverTrigger>
        <PopoverContent
          aria-label={label}
          align="start"
          className={styles.popup}
          style={accent(accentColor)}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            (input.current ?? listbox.current)?.focus();
          }}
        >
          {searchable && (
            <input
              ref={input}
              type="text"
              role="combobox"
              autoComplete="off"
              className={common.field}
              data-size="sm"
              aria-expanded="true"
              aria-autocomplete="list"
              aria-controls={listId}
              aria-activedescendant={activeId}
              placeholder={searchLabel}
              aria-label={searchLabel}
              value={list.query}
              onChange={(event) => {
                list.search(event.target.value);
                setActive(null);
              }}
              onKeyDown={keydown}
            />
          )}
          <div
            ref={listbox}
            className={styles.options}
            role="listbox"
            aria-multiselectable={multi ? true : undefined}
            id={listId}
            aria-label={label}
            tabIndex={searchable ? undefined : 0}
            aria-activedescendant={searchable ? undefined : activeId}
            aria-busy={list.loading}
            onScroll={
              virtual
                ? (event) => setScrollTop(event.currentTarget.scrollTop)
                : undefined
            }
            onKeyDown={keydown}
          >
            {virtual ? (
              <div
                role="presentation"
                style={{
                  position: "relative",
                  height: list.items.length * height,
                }}
              >
                {indices.map((index) =>
                  renderOption(list.items[index]!, index),
                )}
              </div>
            ) : (
              list.items.map(renderOption)
            )}
          </div>
          <div className={styles.status} role="status">
            {list.loading
              ? (props.loadingText ?? "Loading…")
              : list.failed
                ? (props.loadErrorText ?? "Could not load options.")
                : !list.items.length
                  ? (props.emptyText ?? "No options available.")
                  : list.pages > 1
                    ? list.pageText
                    : null}
          </div>
          {list.failed && (
            <Button size="sm" variant="outline" onClick={list.retry}>
              {props.retryLabel ?? "Retry"}
            </Button>
          )}
          {list.pages > 1 && (
            <div className={styles.pager}>
              <Button
                variant="ghost"
                size="sm"
                disabled={list.loading || list.page === 1}
                onClick={() => page(list.page - 1)}
              >
                {props.previousLabel ?? "Previous"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={list.loading || list.page === list.pages}
                onClick={() => page(list.page + 1)}
              >
                {props.nextLabel ?? "Next"}
              </Button>
            </div>
          )}
          {props.clearable &&
            (multi ? multi.values.length > 0 : selected !== null) && (
              <Button
                variant="ghost"
                tone="neutral"
                size="sm"
                onClick={() => pick(null)}
              >
                Clear selection
              </Button>
            )}
          {multi && (
            <Button size="sm" onClick={() => toggle(false)}>
              {multi.doneLabel}
            </Button>
          )}
        </PopoverContent>
      </Popover>
      {!!multi?.values.length && (
        <span
          style={{
            display: "flex",
            gap: 4,
            flexWrap: "wrap",
            padding:
              props.labelPlacement === "inside" ? "0 8px 8px" : undefined,
          }}
        >
          {multi.visible.map((o) => (
            <Button
              key={o.value}
              variant="outline"
              size="sm"
              disabled={disabled || !!o.disabled}
              aria-label={multi.removeLabel?.(o.label)}
              onClick={() => {
                multi.toggle(o);
                trigger.current?.focus();
              }}
            >
              {o.label} ×
            </Button>
          ))}
        </span>
      )}
    </FieldFrame>
  );
});

export const DataSelect = /* @__PURE__ */ forwardRef<
  HTMLButtonElement,
  DataSelectProps
>(function DataSelect(props, ref) {
  return <SelectBase {...props} ref={ref} />;
});
export interface MultiSelectProps
  extends
    Omit<DataSelectProps, "value" | "defaultValue" | "onValueChange">,
    MultiSelectOptions {}
type MultiModel = ReturnType<typeof useMultiSelection> &
  Pick<MultiSelectOptions, "doneLabel" | "removeLabel">;
export const MultiSelect = /* @__PURE__ */ forwardRef<
  HTMLButtonElement,
  MultiSelectProps
>(function MultiSelect(all, ref) {
  const {
    value,
    defaultValue,
    onValueChange,
    maxSelected,
    doneLabel = "Done",
    removeLabel = (label: string) => "Remove " + label,
    ...props
  } = all;
  const multi = useMultiSelection({
    value,
    defaultValue,
    onValueChange,
    ...(maxSelected === undefined ? {} : { maxSelected }),
    options: props.options,
  });
  return (
    <SelectBase
      {...props}
      multi={{ ...multi, doneLabel, removeLabel }}
      ref={ref}
    />
  );
});
