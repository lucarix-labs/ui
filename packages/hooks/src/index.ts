import { useCallback, useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
export * from "./field.js";
export * from "./option-list.js";

export type ToggleResult = readonly [
  value: boolean,
  toggle: () => void,
  setValue: Dispatch<SetStateAction<boolean>>,
];

export interface Disclosure {
  readonly isOpen: boolean;
  readonly open: () => void;
  readonly close: () => void;
  readonly toggle: () => void;
  readonly setOpen: Dispatch<SetStateAction<boolean>>;
}

export function useToggle(initialValue = false): ToggleResult {
  const [value, setValue] = useState(initialValue);
  const toggle = useCallback(() => setValue((previous) => !previous), []);
  return [value, toggle, setValue];
}

export function useDisclosure(defaultOpen = false): Disclosure {
  const [isOpen, toggle, setOpen] = useToggle(defaultOpen);
  const open = useCallback(() => setOpen(true), [setOpen]);
  const close = useCallback(() => setOpen(false), [setOpen]);
  return { isOpen, open, close, toggle, setOpen };
}

export function useDebouncedValue<Value>(value: Value, delayMs: number): Value {
  const [debounced, setDebounced] = useState(() => value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(() => value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

export * from "./advanced-fields.js";
