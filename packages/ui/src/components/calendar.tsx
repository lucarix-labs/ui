import clsx from "clsx";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { ComponentPropsWithoutRef, KeyboardEvent } from "react";
import { Button } from "./button.js";
import { Popover, PopoverContent, PopoverTrigger } from "./overlays.js";
import styles from "../styles/extended.module.css";

const earliest = new Date("0001-01-01T00:00:00Z");
const latest = new Date("9999-12-31T00:00:00Z");
const weekdays = 7;

const noSubscription = () => () => {};
const getServerToday = () => undefined;
function getToday() {
  const now = new Date();
  return `${now.getFullYear().toString().padStart(4, "0")}-${(now.getMonth() + 1).toString().padStart(2, "0")}-${now.getDate().toString().padStart(2, "0")}`;
}

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function parseDate(value: string | null | undefined): Date | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const parsed = new Date(`${value}T00:00:00Z`);
  if (
    !Number.isFinite(parsed.getTime()) ||
    parsed < earliest ||
    dateKey(parsed) !== value
  )
    return undefined;
  return parsed;
}

function addDays(date: Date, offset: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + offset);
  return result;
}

function startOfMonth(date: Date, offset = 0) {
  const result = new Date(date);
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + offset);
  return result;
}

function addMonths(date: Date, offset: number) {
  const month = startOfMonth(date, offset);
  const length = addDays(startOfMonth(month, 1), -1).getUTCDate();
  month.setUTCDate(Math.min(length, date.getUTCDate()));
  return month;
}

function clampDate(date: Date, min: Date, max: Date) {
  return date < min ? min : date > max ? max : date;
}

interface DateSelectionProps {
  /** Date-only value in YYYY-MM-DD format. Use null for an empty controlled value. */
  value?: string | null;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  min?: string;
  max?: string;
  locale?: string;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  previousMonthLabel?: string;
  nextMonthLabel?: string;
}

function useDateSelection(
  value: DateSelectionProps["value"],
  defaultValue: DateSelectionProps["defaultValue"],
  onValueChange: DateSelectionProps["onValueChange"],
) {
  const [local, setLocal] = useState(defaultValue ?? null);
  const selected = value === undefined ? local : value;
  function select(next: string) {
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
  }
  return { selected, select };
}

export interface CalendarProps
  extends
    DateSelectionProps,
    Omit<ComponentPropsWithoutRef<"div">, "children" | "defaultValue"> {
  defaultMonth?: string;
}

export function Calendar({
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  defaultMonth,
  locale = "en",
  weekStartsOn = 0,
  previousMonthLabel = "Previous month",
  nextMonthLabel = "Next month",
  className,
  ...props
}: CalendarProps) {
  const { selected, select } = useDateSelection(
    value,
    defaultValue,
    onValueChange,
  );
  const today = useSyncExternalStore<string | undefined>(
    noSubscription,
    getToday,
    getServerToday,
  );
  const [initialDay] = useState(() => parseDate(defaultMonth));
  const reference = parseDate(selected) ?? initialDay ?? parseDate(today);
  const [position, setPosition] = useState<{
    selection: string | null;
    date: Date;
  }>();
  const minDate = parseDate(min) ?? earliest;
  const maxDate = clampDate(parseDate(max) ?? latest, minDate, latest);
  const current = clampDate(
    position?.selection === selected ? position.date : (reference ?? earliest),
    minDate,
    maxDate,
  );
  const activeKey = dateKey(current);
  const month = startOfMonth(current);
  const startOffset = (month.getUTCDay() - weekStartsOn + weekdays) % weekdays;
  const lastDay = addDays(startOfMonth(month, 1), -1).getUTCDate();
  const rows = Math.ceil((startOffset + lastDay) / weekdays);
  const previous = startOfMonth(month, -1);
  const next = startOfMonth(month, 1);
  const heading = useId();
  const root = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);
  const monthFormat = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
    calendar: "gregory",
  });
  const dayFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: "full",
    timeZone: "UTC",
    calendar: "gregory",
  });
  const shortWeekday = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    timeZone: "UTC",
  });
  const fullWeekday = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    timeZone: "UTC",
  });
  const dayNumber = new Intl.NumberFormat(locale);
  const weekHead = addDays(new Date("2024-01-07T00:00:00Z"), weekStartsOn);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    root.current
      ?.querySelector<HTMLButtonElement>(`[data-calendar-day="${activeKey}"]`)
      ?.focus();
  }, [activeKey]);

  if (!reference) {
    return (
      <div
        {...props}
        ref={root}
        className={clsx(styles.calendar, className)}
        aria-busy="true"
      />
    );
  }

  function update(date: Date, focus = false) {
    const bounded = clampDate(date, minDate, maxDate);
    if (dateKey(bounded) === activeKey) return;
    moveFocus.current = focus;
    setPosition({ selection: selected, date: bounded });
  }

  function keyboard(event: KeyboardEvent<HTMLButtonElement>, date: Date) {
    const offset = (date.getUTCDay() - weekStartsOn + weekdays) % weekdays;
    let target: Date;
    switch (event.key) {
      case "ArrowRight":
        target = addDays(
          date,
          getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1,
        );
        break;
      case "ArrowLeft":
        target = addDays(
          date,
          getComputedStyle(event.currentTarget).direction === "rtl" ? 1 : -1,
        );
        break;
      case "ArrowDown":
        target = addDays(date, weekdays);
        break;
      case "ArrowUp":
        target = addDays(date, -weekdays);
        break;
      case "Home":
        target = addDays(date, -offset);
        break;
      case "End":
        target = addDays(date, weekdays - 1 - offset);
        break;
      case "PageDown":
        target = addMonths(date, event.shiftKey ? 12 : 1);
        break;
      case "PageUp":
        target = addMonths(date, event.shiftKey ? -12 : -1);
        break;
      default:
        return;
    }
    event.preventDefault();
    update(target, true);
  }

  return (
    <div {...props} ref={root} className={clsx(styles.calendar, className)}>
      <div className={styles.calendarHeader}>
        <Button
          variant="ghost"
          size="sm"
          aria-label={previousMonthLabel}
          disabled={previous < startOfMonth(minDate)}
          onClick={() => update(addMonths(current, -1))}
        >
          <span aria-hidden="true" className={styles.calendarArrow}>
            ‹
          </span>
        </Button>
        <p id={heading} aria-live="polite" aria-atomic="true">
          {monthFormat.format(month)}
        </p>
        <Button
          variant="ghost"
          size="sm"
          aria-label={nextMonthLabel}
          disabled={next > startOfMonth(maxDate)}
          onClick={() => update(addMonths(current, 1))}
        >
          <span aria-hidden="true" className={styles.calendarArrow}>
            ›
          </span>
        </Button>
      </div>
      <table
        role="grid"
        aria-labelledby={heading}
        className={styles.calendarTable}
      >
        <thead>
          <tr>
            {Array.from({ length: weekdays }, (_, index) => {
              const day = addDays(weekHead, index);
              return (
                <th key={index} scope="col" abbr={fullWeekday.format(day)}>
                  {shortWeekday.format(day)}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, row) => (
            <tr key={row}>
              {Array.from({ length: weekdays }, (_, column) => {
                const day = row * weekdays + column + 1 - startOffset;
                if (day < 1 || day > lastDay) return <td key={column} />;
                const date = addDays(month, day - 1);
                const key = dateKey(date);
                const disabled = date < minDate || date > maxDate;
                return (
                  <td key={column} aria-selected={key === selected}>
                    <Button
                      variant={key === selected ? "solid" : "ghost"}
                      size="sm"
                      className={styles.calendarDay}
                      data-calendar-day={key}
                      aria-label={dayFormat.format(date)}
                      aria-current={key === today ? "date" : undefined}
                      disabled={disabled}
                      tabIndex={key === activeKey ? 0 : -1}
                      onKeyDown={(event) => keyboard(event, date)}
                      onClick={() => {
                        update(date);
                        select(key);
                      }}
                    >
                      {dayNumber.format(day)}
                    </Button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface DatePickerProps extends DateSelectionProps {
  defaultMonth?: string;
  name?: string;
  id?: string;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function DatePicker({
  name,
  id,
  label = "Date",
  placeholder = "Choose a date",
  disabled,
  className,
  value,
  defaultValue,
  onValueChange,
  ...calendar
}: DatePickerProps) {
  const { selected, select } = useDateSelection(
    value,
    defaultValue,
    onValueChange,
  );
  const [open, setOpen] = useState(false);
  const content = useRef<HTMLDivElement>(null);
  const date = parseDate(selected);
  const text = date
    ? new Intl.DateTimeFormat(calendar.locale ?? "en", {
        dateStyle: "medium",
        timeZone: "UTC",
        calendar: "gregory",
      }).format(date)
    : placeholder;
  return (
    <Popover modal open={open} onOpenChange={setOpen}>
      {name && (
        <input
          type="hidden"
          name={name}
          value={date ? (selected ?? "") : ""}
          disabled={disabled}
        />
      )}
      <PopoverTrigger asChild>
        <Button
          id={id}
          className={className}
          variant="outline"
          disabled={disabled}
          aria-label={`${label}: ${text}`}
        >
          {text}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        ref={content}
        aria-label={label}
        align="start"
        className={styles.datePopover}
        onOpenAutoFocus={(event) => {
          const day = content.current?.querySelector<HTMLButtonElement>(
            '[data-calendar-day][tabindex="0"]',
          );
          if (day) {
            event.preventDefault();
            day.focus();
          }
        }}
      >
        <Calendar
          {...calendar}
          value={selected}
          onValueChange={(next) => {
            select(next);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
