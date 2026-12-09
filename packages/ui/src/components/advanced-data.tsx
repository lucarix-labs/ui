import clsx from "clsx";
import { useState } from "react";
import type { ReactNode } from "react";
import { Pagination, Table } from "./collections.js";
import { Button } from "./button.js";
import { Checkbox } from "./fields.js";
import { Stack } from "./layout.js";
import { clamp, useControlledValue } from "./advanced-state.js";
import styles from "../styles/advanced.module.css";

export interface DataGridColumn<Row> {
  id: string;
  label: string;
  value: (row: Row) => string | number | boolean | null | undefined;
  render?: (row: Row) => ReactNode;
  sortable?: boolean;
}

export interface DataGridSort {
  columnId: string;
  direction: "ascending" | "descending";
}

export interface DataGridProps<Row> {
  columns: readonly DataGridColumn<Row>[];
  rows: readonly Row[];
  getRowId: (row: Row) => string;
  caption: string;
  query?: string;
  pageSize?: number;
  sort?: DataGridSort | null;
  defaultSort?: DataGridSort;
  onSortChange?: (sort: DataGridSort | null) => void;
  selectable?: boolean;
  selectedIds?: readonly string[];
  defaultSelectedIds?: readonly string[];
  onSelectionChange?: (ids: readonly string[]) => void;
  getRowLabel?: (row: Row) => string;
  emptyLabel?: string;
  className?: string;
}

const collator = new Intl.Collator("en", {
  numeric: true,
  sensitivity: "base",
});
const emptySelection: readonly string[] = [];

export function DataGrid<Row>({
  columns,
  rows,
  getRowId,
  caption,
  query = "",
  pageSize = 25,
  sort,
  defaultSort,
  onSortChange,
  selectable = false,
  selectedIds,
  defaultSelectedIds = emptySelection,
  onSelectionChange,
  getRowLabel = getRowId,
  emptyLabel = "No matching rows.",
  className,
}: DataGridProps<Row>) {
  const [sorting, changeSort] = useControlledValue(
    sort,
    defaultSort ?? null,
    onSortChange,
  );
  const [selection, changeSelection] = useControlledValue(
    selectedIds,
    defaultSelectedIds,
    onSelectionChange,
  );
  const matches = query.trim().toLocaleLowerCase("en");
  const [pagination, setPagination] = useState({ matches, pageSize, page: 1 });
  if (
    pagination.matches !== matches ||
    !Object.is(pagination.pageSize, pageSize)
  ) {
    setPagination({ matches, pageSize, page: 1 });
  }
  const setPage = (page: number) => setPagination({ matches, pageSize, page });
  const matching = matches
    ? rows.filter((row) =>
        columns.some((column) =>
          String(column.value(row) ?? "")
            .toLocaleLowerCase("en")
            .includes(matches),
        ),
      )
    : rows;
  const sortingColumn = columns.find(
    (column) => column.id === sorting?.columnId && column.sortable !== false,
  );
  const ordered =
    sortingColumn && sorting
      ? [...matching].sort((left, right) => {
          const a = sortingColumn.value(left);
          const b = sortingColumn.value(right);
          const comparison =
            typeof a === "number" && typeof b === "number"
              ? (Number.isFinite(a) ? a : 0) - (Number.isFinite(b) ? b : 0)
              : collator.compare(String(a ?? ""), String(b ?? ""));
          return sorting.direction === "ascending" ? comparison : -comparison;
        })
      : matching;
  const limit = Math.floor(clamp(pageSize, 1, Number.MAX_SAFE_INTEGER));
  const totalPages = Math.max(1, Math.ceil(ordered.length / limit));
  const currentPage = Math.min(pagination.page, totalPages);
  const visible = ordered.slice((currentPage - 1) * limit, currentPage * limit);
  const selected = new Set(selection);
  const ids = visible.map(getRowId);
  const allSelected = ids.length > 0 && ids.every((id) => selected.has(id));
  const partiallySelected = !allSelected && ids.some((id) => selected.has(id));

  function toggle(ids: readonly string[], checked: boolean) {
    const next = new Set(selection);
    for (const id of ids) {
      if (checked) next.add(id);
      else next.delete(id);
    }
    changeSelection([...next]);
  }

  return (
    <Stack className={className}>
      <Table scrollLabel={`${caption} data grid`}>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {selectable && (
              <th scope="col">
                <Checkbox
                  aria-label="Select rows on this page"
                  checked={allSelected}
                  disabled={ids.length === 0}
                  ref={(input) => {
                    if (input) input.indeterminate = partiallySelected;
                  }}
                  onChange={(event) => toggle(ids, event.currentTarget.checked)}
                />
              </th>
            )}
            {columns.map((column) => {
              const direction =
                sortingColumn === column ? sorting?.direction : undefined;
              return (
                <th key={column.id} scope="col" aria-sort={direction}>
                  {column.sortable === false ? (
                    column.label
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setPage(1);
                        changeSort({
                          columnId: column.id,
                          direction:
                            direction === "ascending"
                              ? "descending"
                              : "ascending",
                        });
                      }}
                    >
                      {column.label}
                      {direction && (
                        <span aria-hidden="true">
                          {" "}
                          {direction === "ascending" ? "↑" : "↓"}
                        </span>
                      )}
                    </Button>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {visible.length === 0 && (
            <tr>
              <td colSpan={Math.max(1, columns.length + Number(selectable))}>
                {emptyLabel}
              </td>
            </tr>
          )}
          {visible.map((row) => {
            const id = getRowId(row);
            return (
              <tr key={id}>
                {selectable && (
                  <td>
                    <Checkbox
                      aria-label={`Select ${getRowLabel(row)}`}
                      checked={selected.has(id)}
                      onChange={(event) =>
                        toggle([id], event.currentTarget.checked)
                      }
                    />
                  </td>
                )}
                {columns.map((column) => (
                  <td key={column.id}>
                    {column.render
                      ? column.render(row)
                      : String(column.value(row) ?? "")}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </Table>
      {totalPages > 1 && (
        <Pagination
          aria-label={`${caption} pages`}
          page={currentPage}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      )}
    </Stack>
  );
}

export interface VirtualListProps<Item> {
  items: readonly Item[];
  renderItem: (item: Item, index: number) => ReactNode;
  getKey: (item: Item, index: number) => string | number;
  label: string;
  height: number;
  rowHeight: number;
  overscan?: number;
  className?: string;
}

export function VirtualList<Item>({
  items,
  renderItem,
  getKey,
  label,
  height,
  rowHeight,
  overscan = 3,
  className,
}: VirtualListProps<Item>) {
  const [scrollTop, setScrollTop] = useState(0);
  const viewport = clamp(height, 1, Number.MAX_SAFE_INTEGER);
  const row = clamp(rowHeight, 1, Number.MAX_SAFE_INTEGER);
  const padding = Math.floor(clamp(overscan, 0, items.length));
  const total = row * items.length;
  const scroll = clamp(scrollTop, 0, Math.max(0, total - viewport));
  const start = Math.max(0, Math.floor(scroll / row) - padding);
  const end = Math.min(
    items.length,
    Math.ceil((scroll + viewport) / row) + padding,
  );
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={clsx(styles.virtual, className)}
      style={{ height: viewport }}
      onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
    >
      <ol role="list" className={styles.virtualItems} style={{ height: total }}>
        {items.slice(start, end).map((item, offset) => {
          const index = start + offset;
          return (
            <li
              key={getKey(item, index)}
              className={styles.virtualRow}
              aria-setsize={items.length}
              aria-posinset={index + 1}
              style={{ height: row, insetBlockStart: index * row }}
            >
              {renderItem(item, index)}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
