import type { SetFieldOptions } from "./types.js";

interface ArrayController<Item> {
  readonly value: readonly Item[];
  updateValue(
    update: (current: readonly Item[]) => Item[],
    options?: SetFieldOptions,
  ): void;
}

export interface FieldArray<Item> {
  readonly rows: readonly { key: string; value: Item }[];
  append(value: Item): void;
  replace(index: number, value: Item): void;
  remove(index: number): void;
  move(from: number, to: number): void;
}

export function fieldArray<Item>(
  field: ArrayController<Item>,
  keyFor: (item: Item) => string,
): FieldArray<Item> {
  function editIndexes(
    indexes: readonly number[],
    edit: (items: Item[]) => void,
  ) {
    field.updateValue((items) => {
      if (
        indexes.some(
          (index) =>
            !Number.isInteger(index) || index < 0 || index >= items.length,
        )
      ) {
        return items as Item[];
      }
      const next = items.slice();
      edit(next);
      return next;
    });
  }

  return {
    rows: field.value.map((value) => ({ key: keyFor(value), value })),
    append: (value) => field.updateValue((items) => [...items, value]),
    replace: (index, value) =>
      editIndexes([index], (items) => {
        items[index] = value;
      }),
    remove: (index) =>
      editIndexes([index], (items) => {
        items.splice(index, 1);
      }),
    move: (from, to) => {
      if (from === to) return;
      editIndexes([from, to], (items) => {
        const [item] = items.splice(from, 1);
        items.splice(to, 0, item!);
      });
    },
  };
}
