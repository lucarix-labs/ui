import { useState } from "react";
import { I18nManager, ScrollView, View } from "react-native";
import type { ViewProps } from "react-native";
import { useTheme } from "../providers/theme-provider.js";
import { Button } from "./button.js";
import {
  BottomSheet,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetTrigger,
} from "./dialog.js";
import { Stack } from "./layout.js";
import { useControllable } from "./primitives.js";
import { Text } from "./typography.js";

const earliest = new Date("0001-01-01T00:00:00Z");
const latest = new Date("9999-12-31T00:00:00Z");
const sunday = new Date("2024-01-07T00:00:00Z");

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function parseDate(value: string | null | undefined): Date | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) &&
    date >= earliest &&
    dateKey(date) === value
    ? date
    : undefined;
}

function addDays(date: Date, days: number) {
  const shifted = new Date(date);
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return shifted;
}

function monthStart(date: Date, offset = 0) {
  const shifted = new Date(date);
  shifted.setUTCDate(1);
  shifted.setUTCMonth(shifted.getUTCMonth() + offset);
  return shifted;
}

function dateToday() {
  const local = new Date();
  return new Date(
    Date.UTC(local.getFullYear(), local.getMonth(), local.getDate()),
  );
}

function clampDate(date: Date, min: Date, max: Date) {
  return date < min ? min : date > max ? max : date;
}

interface DateSelectionProps {
  value?: string | null;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  min?: string;
  max?: string;
  defaultMonth?: string;
  locale?: string;
  direction?: "ltr" | "rtl";
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  previousMonthLabel?: string;
  nextMonthLabel?: string;
}

export interface CalendarProps
  extends DateSelectionProps, Omit<ViewProps, "children"> {}

export function Calendar({
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  defaultMonth,
  locale = "en",
  direction = I18nManager.isRTL ? "rtl" : "ltr",
  weekStartsOn = 0,
  previousMonthLabel = "Previous month",
  nextMonthLabel = "Next month",
  style,
  onLayout,
  ...props
}: CalendarProps) {
  const { theme } = useTheme();
  const [selected, select] = useControllable<string | null>(
    value,
    defaultValue ?? null,
    onValueChange === undefined
      ? undefined
      : (next) => {
          if (next !== null) onValueChange(next);
        },
  );
  const [initialMonth] = useState(() => parseDate(defaultMonth) ?? dateToday());
  const [position, setPosition] = useState<{
    selection: string | null;
    date: Date;
  }>();
  const [width, setWidth] = useState(0);
  const start = parseDate(min) ?? earliest;
  const end = clampDate(parseDate(max) ?? latest, start, latest);
  const month = monthStart(
    clampDate(
      position?.selection === selected
        ? position.date
        : (parseDate(selected) ?? initialMonth),
      start,
      end,
    ),
  );
  const previous = monthStart(month, -1);
  const next = monthStart(month, 1);
  const firstColumn = (month.getUTCDay() - weekStartsOn + 7) % 7;
  const days = addDays(next, -1).getUTCDate();
  const weeks = Math.ceil((firstColumn + days) / 7);
  const cellWidth = Math.max(44, Math.floor(width / 7));
  const today = dateKey(dateToday());
  const format = { timeZone: "UTC", calendar: "gregory" } as const;
  const monthLabel = new Intl.DateTimeFormat(locale, {
    ...format,
    month: "long",
    year: "numeric",
  }).format(month);
  const dayLabel = new Intl.DateTimeFormat(locale, {
    ...format,
    dateStyle: "full",
  });
  const dayNumber = new Intl.NumberFormat(locale);
  const weekDay = new Intl.DateTimeFormat(locale, {
    ...format,
    weekday: "short",
  });

  return (
    <View
      {...props}
      style={style}
      onLayout={(event) => {
        setWidth(event.nativeEvent.layout.width);
        onLayout?.(event);
      }}
    >
      <Stack
        direction="row"
        align="center"
        justify="between"
        gap="xs"
        style={{ direction }}
      >
        <Button
          variant="ghost"
          size="sm"
          disabled={previous < monthStart(start)}
          accessibilityLabel={previousMonthLabel}
          onPress={() => setPosition({ selection: selected, date: previous })}
        >
          {direction === "rtl" ? "›" : "‹"}
        </Button>
        <Text
          accessibilityLiveRegion="polite"
          style={{
            flexShrink: 1,
            textAlign: "center",
            fontWeight: theme.typography.fontWeight.semibold,
          }}
        >
          {monthLabel}
        </Text>
        <Button
          variant="ghost"
          size="sm"
          disabled={next > monthStart(end)}
          accessibilityLabel={nextMonthLabel}
          onPress={() => setPosition({ selection: selected, date: next })}
        >
          {direction === "rtl" ? "‹" : "›"}
        </Button>
      </Stack>
      <ScrollView
        horizontal
        keyboardShouldPersistTaps="handled"
        style={{ direction }}
      >
        <View style={{ width: 7 * cellWidth }}>
          <View style={{ flexDirection: "row" }}>
            {Array.from({ length: 7 }, (_, column) => (
              <Text
                key={column}
                size="xs"
                tone="muted"
                style={{
                  width: cellWidth,
                  textAlign: "center",
                  paddingVertical: theme.spacing.xs,
                }}
              >
                {weekDay.format(addDays(sunday, weekStartsOn + column))}
              </Text>
            ))}
          </View>
          {Array.from({ length: weeks }, (_, week) => (
            <View key={week} style={{ flexDirection: "row" }}>
              {Array.from({ length: 7 }, (_, column) => {
                const day = week * 7 + column + 1 - firstColumn;
                if (day < 1 || day > days)
                  return <View key={column} style={{ width: cellWidth }} />;
                const date = addDays(month, day - 1);
                const key = dateKey(date);
                const active = key === selected;
                return (
                  <Button
                    key={column}
                    size="sm"
                    variant={
                      active ? "solid" : key === today ? "outline" : "ghost"
                    }
                    style={{ width: cellWidth, paddingHorizontal: 0 }}
                    disabled={date < start || date > end}
                    accessibilityLabel={dayLabel.format(date)}
                    accessibilityState={{ selected: active }}
                    onPress={() => select(key)}
                  >
                    {dayNumber.format(day)}
                  </Button>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

export interface DatePickerProps extends DateSelectionProps {
  label?: string;
  placeholder?: string;
  closeLabel?: string;
  disabled?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  testID?: string;
}

export function DatePicker({
  label = "Date",
  placeholder = "Choose a date",
  closeLabel = "Cancel",
  disabled,
  open,
  defaultOpen = false,
  onOpenChange,
  value,
  defaultValue,
  onValueChange,
  testID,
  ...calendar
}: DatePickerProps) {
  const { theme } = useTheme();
  const [selected, select] = useControllable<string | null>(
    value,
    defaultValue ?? null,
    onValueChange === undefined
      ? undefined
      : (next) => {
          if (next !== null) onValueChange(next);
        },
  );
  const [visible, setVisible] = useControllable(
    open,
    defaultOpen,
    onOpenChange,
  );
  const date = parseDate(selected);
  const visibleLabel = date
    ? new Intl.DateTimeFormat(calendar.locale ?? "en", {
        timeZone: "UTC",
        calendar: "gregory",
        dateStyle: "medium",
      }).format(date)
    : placeholder;
  return (
    <BottomSheet open={visible} onOpenChange={setVisible}>
      <BottomSheetTrigger
        variant="outline"
        accessibilityLabel={`${label}, ${visibleLabel}`}
        {...(disabled === undefined ? {} : { disabled })}
        {...(testID === undefined ? {} : { testID })}
      >
        {visibleLabel}
      </BottomSheetTrigger>
      <BottomSheetContent
        label={label}
        style={{ paddingHorizontal: theme.spacing.sm }}
      >
        <Stack gap="sm">
          <Calendar
            {...calendar}
            value={selected}
            onValueChange={(next) => {
              select(next);
              setVisible(false);
            }}
          />
          <BottomSheetClose variant="ghost">{closeLabel}</BottomSheetClose>
        </Stack>
      </BottomSheetContent>
    </BottomSheet>
  );
}
