import clsx from "clsx";
import { forwardRef, useState } from "react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { Theme } from "@lucarix/tokens";
import { Button } from "./button.js";
import styles from "../styles/extended.module.css";

export interface GridProps extends ComponentPropsWithoutRef<"div"> {
  columns?: number;
  minColumnWidth?: string;
  gap?: keyof Theme["spacing"];
}

export const Grid = /* @__PURE__ */ forwardRef<HTMLDivElement, GridProps>(
  function Grid(
    {
      columns,
      minColumnWidth = "14rem",
      gap = "md",
      className,
      style,
      ...props
    },
    ref,
  ) {
    const template =
      columns !== undefined && Number.isFinite(columns)
        ? `repeat(${Math.max(1, Math.floor(columns))}, minmax(0, 1fr))`
        : `repeat(auto-fit, minmax(min(100%, ${minColumnWidth}), 1fr))`;
    return (
      <div
        {...props}
        ref={ref}
        className={clsx(styles.grid, className)}
        style={{
          gridTemplateColumns: template,
          gap: `var(--lucarix-spacing-${gap})`,
          ...style,
        }}
      />
    );
  },
);

export interface TableProps extends ComponentPropsWithoutRef<"table"> {
  scrollLabel?: string;
  wrapperClassName?: string;
}

export const Table = /* @__PURE__ */ forwardRef<HTMLTableElement, TableProps>(
  function Table({ scrollLabel, wrapperClassName, className, ...props }, ref) {
    return (
      <div
        className={clsx(styles.tableScroll, wrapperClassName)}
        role={scrollLabel ? "region" : undefined}
        aria-label={scrollLabel}
        tabIndex={scrollLabel ? 0 : undefined}
      >
        <table {...props} ref={ref} className={clsx(styles.table, className)} />
      </div>
    );
  },
);

export interface PaginationProps extends Omit<
  ComponentPropsWithoutRef<"nav">,
  "children"
> {
  totalPages: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  previousLabel?: string;
  nextLabel?: string;
  getPageLabel?: (page: number) => string;
}

const defaultPageLabel = (page: number) => `Page ${page}`;

export function Pagination({
  totalPages,
  page,
  defaultPage = 1,
  onPageChange,
  previousLabel = "Previous",
  nextLabel = "Next",
  getPageLabel = defaultPageLabel,
  className,
  "aria-label": label = "Pagination",
  ...props
}: PaginationProps) {
  const [internal, setInternal] = useState(defaultPage);
  const count = Number.isFinite(totalPages)
    ? Math.max(1, Math.floor(totalPages))
    : 1;
  const requested = page ?? internal;
  const current = Number.isFinite(requested)
    ? Math.min(count, Math.max(1, Math.floor(requested)))
    : 1;
  const start = Math.max(1, Math.min(current - 2, count - 4));
  const end = Math.min(count, start + 4);
  const pages = Array.from(
    { length: end - start + 1 },
    (_, index) => start + index,
  );
  if (start > 1) pages.unshift(1);
  if (end < count) pages.push(count);

  function change(next: number) {
    if (next === current || next < 1 || next > count) return;
    if (page === undefined) setInternal(next);
    onPageChange?.(next);
  }

  return (
    <nav
      {...props}
      aria-label={label}
      className={clsx(styles.pagination, className)}
    >
      <Button
        size="sm"
        variant="outline"
        disabled={current === 1}
        onClick={() => change(current - 1)}
      >
        {previousLabel}
      </Button>
      <ul role="list" className={styles.pages}>
        {pages.map((number, index) => (
          <li key={number} className={styles.page}>
            {number - (pages[index - 1] ?? number) > 1 && (
              <span aria-hidden="true">…</span>
            )}
            <Button
              size="sm"
              variant={number === current ? "solid" : "ghost"}
              aria-label={getPageLabel(number)}
              aria-current={number === current ? "page" : undefined}
              onClick={() => change(number)}
            >
              {number}
            </Button>
          </li>
        ))}
      </ul>
      <Button
        size="sm"
        variant="outline"
        disabled={current === count}
        onClick={() => change(current + 1)}
      >
        {nextLabel}
      </Button>
    </nav>
  );
}

export interface StepperStep {
  id: string;
  label: string;
  description?: ReactNode;
  disabled?: boolean;
}

export interface StepperProps extends Omit<
  ComponentPropsWithoutRef<"ol">,
  "children"
> {
  steps: readonly StepperStep[];
  currentStep: string;
  onStepChange?: (id: string) => void;
}

export function Stepper({
  steps,
  currentStep,
  onStepChange,
  className,
  ...props
}: StepperProps) {
  const currentIndex = steps.findIndex((step) => step.id === currentStep);
  return (
    <ol {...props} role="list" className={clsx(styles.stepper, className)}>
      {steps.map(({ id, label, description, disabled }, index) => {
        const current = id === currentStep;
        return (
          <li
            key={id}
            className={styles.step}
            aria-current={current ? "step" : undefined}
            data-state={
              current
                ? "current"
                : index < currentIndex
                  ? "complete"
                  : "pending"
            }
          >
            {onStepChange ? (
              <Button
                variant="ghost"
                size="sm"
                className={styles.stepLabel}
                disabled={disabled}
                onClick={() => onStepChange(id)}
              >
                <span aria-hidden="true">{index + 1}</span>
                {label}
              </Button>
            ) : (
              <span className={styles.stepLabel}>
                <span aria-hidden="true">{index + 1}</span>
                {label}
              </span>
            )}
            {description != null && (
              <div className={styles.stepDescription}>{description}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
