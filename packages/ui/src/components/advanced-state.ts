import { useCallback, useState } from "react";

export function useControlledValue<Value>(
  value: Value | undefined,
  defaultValue: Value,
  onChange: ((next: Value) => void) | undefined,
) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value === undefined ? internal : value;
  const change = useCallback(
    (next: Value) => {
      if (Object.is(next, current)) return;
      if (value === undefined) setInternal(next);
      onChange?.(next);
    },
    [current, value, onChange],
  );
  return [current, change] as const;
}

export function clamp(value: number, min: number, max: number) {
  return Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : min;
}
