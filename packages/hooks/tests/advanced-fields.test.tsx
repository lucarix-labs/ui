// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { it, expect, vi } from "vitest";
import {
  currencyCodec,
  phoneNumber,
  useDateRange,
  useMultiSelection,
  useOtpField,
} from "../src/index.js";
it("preserves large minor units, locale separators and negative zero", () => {
  const money = currencyCodec({
    locale: "de-DE",
    currency: "EUR",
    allowNegative: true,
  });
  for (const amount of ["-0.05", "12345678901234567890.01", "9.00"])
    expect(money.parse(money.format(amount))).toBe(amount);
  expect(currencyCodec().format("123456.7")).toBe("₹1,23,456.70");
  expect(currencyCodec({ currency: "JPY" }).validate("1.2")).toBeTruthy();
  expect(currencyCodec().validate("-1")).toBeTruthy();
  expect(phoneNumber("098 765", "+91")).toBe("+91098765");
  expect(phoneNumber("00 44 (123) 45", "+91")).toBe("+4412345");
});
it("retains leading zeros and only completes a changed code", () => {
  const onComplete = vi.fn();
  const { result } = renderHook(() => useOtpField({ length: 4, onComplete }));
  act(() => result.current.input("0-1 2 34"));
  act(() => result.current.input("0123"));
  expect(onComplete).toHaveBeenCalledWith("0123");
  expect(onComplete).toHaveBeenCalledTimes(1);
});
it("resets the end when a range start overtakes it", () => {
  const { result } = renderHook(() =>
    useDateRange({
      label: "Dates",
      defaultValue: { start: null, end: "2026-01-01" },
    }),
  );
  act(() => result.current.first.onValueChange("2026-01-02"));
  expect(result.current.last.min).toBe("2026-01-02");
  act(() => result.current.last.onValueChange("2026-01-01"));
  expect(result.current.end).toBeNull();
});
it("caches a remote label, respects locks and ignores additional choices at the cap", () => {
  const { result } = renderHook(() =>
    useMultiSelection({
      options: [{ value: "a", label: "A", disabled: true }],
      defaultValue: ["a"],
      maxSelected: 2,
    }),
  );
  act(() => result.current.toggle({ value: "b", label: "Remote" }));
  act(() => result.current.toggle({ value: "c", label: "Other" }));
  expect(result.current.visible.map((o) => o.label)).toEqual(["A", "Remote"]);
  act(() => result.current.clear());
  expect(result.current.values).toEqual(["a"]);
});

it("formats Indian lakh groups without passing BigInt to Hermes Intl and rejects malformed groups", () => {
  const inspect = vi.spyOn(Intl.NumberFormat.prototype, "formatToParts");
  try {
    const codec = currencyCodec();
    expect(codec.format("123456789012345678.09")).toBe(
      "₹1,23,45,67,89,01,23,45,678.09",
    );
    expect(codec.parse("₹1,23,456.78")).toBe("123456.78");
    expect(codec.validate(codec.parse("12,50"))).toBeTruthy();
    expect(
      inspect.mock.calls.every(([value]) => typeof value === "number"),
    ).toBe(true);
  } finally {
    inspect.mockRestore();
  }
});
