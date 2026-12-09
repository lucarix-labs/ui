import { Children, useState } from "react";
import { ScrollView, View } from "react-native";
import type { ViewProps } from "react-native";
import type { Theme } from "@lucarix/tokens";
import { useTheme } from "../providers/theme-provider.js";
import { Button } from "./button.js";
import { Stack } from "./layout.js";
import { useControllable } from "./primitives.js";
import { Text } from "./typography.js";

export interface GridProps extends ViewProps {
  columns?: number;
  minColumnWidth?: number;
  gap?: keyof Theme["spacing"];
}

export function Grid({
  columns,
  minColumnWidth = 164,
  gap = "md",
  children,
  style,
  onLayout,
  ...props
}: GridProps) {
  const { theme } = useTheme();
  const [width, setWidth] = useState(0);
  const spacing = theme.spacing[gap];
  const minimum = Number.isFinite(minColumnWidth)
    ? Math.max(1, minColumnWidth)
    : 164;
  const count = Math.max(
    1,
    Math.floor(
      columns !== undefined && Number.isFinite(columns)
        ? columns
        : (width + spacing) / (minimum + spacing),
    ),
  );
  const cellWidth =
    width > 0 ? Math.max(0, (width - (count - 1) * spacing) / count) : "100%";
  return (
    <View
      collapsable={false}
      {...props}
      onLayout={(event) => {
        setWidth(event.nativeEvent.layout.width);
        onLayout?.(event);
      }}
      style={[{ flexDirection: "row", flexWrap: "wrap", gap: spacing }, style]}
    >
      {Children.map(children, (child) =>
        child == null ? null : (
          <View style={{ width: cellWidth, minWidth: 0 }}>{child}</View>
        ),
      )}
    </View>
  );
}

export interface TableColumn {
  key: string;
  label: string;
  minWidth?: number;
}

export interface TableRow {
  id: string;
  cells: Readonly<Record<string, string | number>>;
}

export interface TableProps extends Omit<ViewProps, "children"> {
  columns: readonly TableColumn[];
  rows: readonly TableRow[];
  caption?: string;
  emptyLabel?: string;
}

export function Table({
  columns,
  rows,
  caption,
  emptyLabel = "No rows to display.",
  style,
  ...props
}: TableProps) {
  const { theme } = useTheme();
  const widths = columns.map((column) =>
    column.minWidth && Number.isFinite(column.minWidth)
      ? Math.max(44, column.minWidth)
      : 112,
  );
  const minWidth = widths.reduce((total, width) => total + width, 0);
  const divider = { borderBottomWidth: 1, borderColor: theme.colors.border };
  function cell(index: number) {
    return { minWidth: widths[index], flex: 1, padding: theme.spacing.sm };
  }
  return (
    <View
      {...props}
      style={[
        {
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.md,
          overflow: "hidden",
        },
        style,
      ]}
    >
      {caption && (
        <Text
          style={{
            padding: theme.spacing.sm,
            fontWeight: theme.typography.fontWeight.semibold,
          }}
        >
          {caption}
        </Text>
      )}
      <ScrollView
        horizontal
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View style={{ minWidth, flexGrow: 1 }}>
          <View
            style={[
              {
                flexDirection: "row",
                backgroundColor: theme.colors.surfaceMuted,
              },
              divider,
            ]}
          >
            {columns.map((column, index) => (
              <Text
                key={column.key}
                accessibilityRole="header"
                size="sm"
                style={[
                  cell(index),
                  { fontWeight: theme.typography.fontWeight.semibold },
                ]}
              >
                {column.label}
              </Text>
            ))}
          </View>
          {rows.length === 0 && (
            <Text size="sm" tone="muted" style={{ padding: theme.spacing.sm }}>
              {emptyLabel}
            </Text>
          )}
          {rows.map((row, index) => (
            <View
              key={row.id}
              style={[
                { flexDirection: "row" },
                index < rows.length - 1 && divider,
              ]}
            >
              {columns.map((column, columnIndex) => {
                const content = row.cells[column.key] ?? "";
                return (
                  <Text
                    key={column.key}
                    size="sm"
                    accessibilityLabel={`${column.label}, ${content}`}
                    style={cell(columnIndex)}
                  >
                    {content}
                  </Text>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

export interface PaginationProps extends Omit<ViewProps, "children"> {
  totalPages: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  previousLabel?: string;
  nextLabel?: string;
  getPageLabel?: (page: number) => string;
}

const pageLabel = (page: number) => `Page ${page}`;

export function Pagination({
  totalPages,
  page,
  defaultPage = 1,
  onPageChange,
  previousLabel = "Previous",
  nextLabel = "Next",
  getPageLabel = pageLabel,
  ...props
}: PaginationProps) {
  const [requested, setPage] = useControllable(page, defaultPage, onPageChange);
  const count = Number.isFinite(totalPages)
    ? Math.max(1, Math.floor(totalPages))
    : 1;
  const current = Number.isFinite(requested)
    ? Math.min(count, Math.max(1, Math.floor(requested)))
    : 1;
  const start = Math.max(1, Math.min(current - 1, count - 2));
  const end = Math.min(count, start + 2);
  const visible = Array.from(
    { length: end - start + 1 },
    (_, index) => start + index,
  );
  if (start > 1) visible.unshift(1);
  if (end < count) visible.push(count);
  return (
    <Stack
      accessibilityLabel="Pagination"
      {...props}
      direction="row"
      gap="xs"
      wrap
    >
      <Button
        size="sm"
        variant="outline"
        disabled={current <= 1}
        onPress={() => setPage(current - 1)}
      >
        {previousLabel}
      </Button>
      {visible.map((number) => (
        <Button
          key={number}
          size="sm"
          variant={number === current ? "solid" : "ghost"}
          accessibilityLabel={getPageLabel(number)}
          accessibilityState={{ selected: number === current }}
          onPress={() => {
            if (number !== current) setPage(number);
          }}
        >
          {number}
        </Button>
      ))}
      <Button
        size="sm"
        variant="outline"
        disabled={current >= count}
        onPress={() => setPage(current + 1)}
      >
        {nextLabel}
      </Button>
    </Stack>
  );
}

export interface StepperStep {
  id: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface StepperProps extends Omit<ViewProps, "children"> {
  steps: readonly StepperStep[];
  currentStep: string;
  onStepChange?: (id: string) => void;
}

export function Stepper({
  steps,
  currentStep,
  onStepChange,
  ...props
}: StepperProps) {
  const { theme } = useTheme();
  const currentIndex = steps.findIndex((step) => step.id === currentStep);
  return (
    <Grid {...props} minColumnWidth={120} gap="sm">
      {steps.map(({ id, label, description, disabled }, index) => {
        const selected = id === currentStep;
        const state = selected
          ? "current step"
          : index < currentIndex
            ? "completed"
            : "pending";
        const name = `Step ${index + 1}, ${label}, ${state}`;
        return (
          <View
            key={id}
            style={{
              borderTopWidth: 2,
              borderColor: selected
                ? theme.colors.primary
                : theme.colors.borderStrong,
              paddingTop: theme.spacing.xs,
            }}
          >
            {onStepChange ? (
              <Button
                size="sm"
                variant={selected ? "solid" : "ghost"}
                {...(disabled === undefined ? {} : { disabled })}
                accessibilityLabel={name}
                accessibilityState={{ selected }}
                onPress={() => onStepChange(id)}
              >{`${index + 1}. ${label}`}</Button>
            ) : (
              <Text
                accessibilityLabel={name}
                style={{ fontWeight: theme.typography.fontWeight.semibold }}
              >{`${index + 1}. ${label}`}</Text>
            )}
            {description && (
              <Text size="sm" tone="muted">
                {description}
              </Text>
            )}
          </View>
        );
      })}
    </Grid>
  );
}

export interface NavigationMenuItem {
  id: string;
  label: string;
  disabled?: boolean;
}
export interface NavigationMenuProps extends Omit<ViewProps, "children"> {
  items: readonly NavigationMenuItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

export function NavigationMenu({
  items,
  value,
  defaultValue,
  onValueChange,
  ...props
}: NavigationMenuProps) {
  const [selected, select] = useControllable(
    value,
    defaultValue ?? items.find((item) => !item.disabled)?.id ?? "",
    onValueChange,
  );
  return (
    <Stack {...props} direction="row" gap="xs" wrap>
      {items.map(({ id, label, disabled }) => (
        <Button
          key={id}
          variant={id === selected ? "solid" : "outline"}
          size="sm"
          accessibilityState={{ selected: id === selected }}
          {...(disabled === undefined ? {} : { disabled })}
          onPress={() => select(id)}
        >
          {label}
        </Button>
      ))}
    </Stack>
  );
}
