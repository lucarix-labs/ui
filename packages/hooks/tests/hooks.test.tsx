// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useDebouncedValue, useDisclosure, useToggle } from "../src/index.js";
import { useMediaQuery, useReducedMotion } from "../src/web.js";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function advanceTimers(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe("shared hooks", () => {
  it("keeps toggle actions stable and uses the latest value for queued updates", () => {
    const { result, rerender } = renderHook(
      ({ initial }) => useToggle(initial),
      {
        initialProps: { initial: true },
      },
    );
    const [initial, toggle, setValue] = result.current;
    expect(initial).toBe(true);

    act(() => {
      toggle();
      toggle();
    });
    expect(result.current).toEqual([true, toggle, setValue]);
    act(() => setValue(false));
    rerender({ initial: true });
    expect(result.current).toEqual([false, toggle, setValue]);
  });

  it("exposes stable actions for opening, closing and toggling a disclosure", () => {
    const { result } = renderHook(() => useDisclosure(true));
    const { open, close, toggle, setOpen } = result.current;
    expect(result.current.isOpen).toBe(true);
    act(close);
    expect(result.current.isOpen).toBe(false);
    act(open);
    expect(result.current.isOpen).toBe(true);
    act(toggle);
    expect(result.current).toEqual({
      isOpen: false,
      open,
      close,
      toggle,
      setOpen,
    });
    act(() => setOpen(true));
    expect(result.current.isOpen).toBe(true);
  });

  it("returns the initial value immediately and commits only the latest settled change", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value, 250),
      {
        initialProps: { value: "initial" },
      },
    );
    expect(result.current).toBe("initial");
    rerender({ value: "intermediate" });
    advanceTimers(200);
    rerender({ value: "final" });
    advanceTimers(249);
    expect(result.current).toBe("initial");
    advanceTimers(1);
    expect(result.current).toBe("final");
  });

  it("stores function values and restarts a pending timer when the delay changes", () => {
    vi.useFakeTimers();
    const first = vi.fn();
    const second = vi.fn();
    const { result, rerender, unmount } = renderHook(
      ({ value, delay }) => useDebouncedValue(value, delay),
      { initialProps: { value: first, delay: 100 } },
    );
    expect(result.current).toBe(first);
    rerender({ value: second, delay: 100 });
    advanceTimers(60);
    rerender({ value: second, delay: 300 });
    advanceTimers(299);
    expect(result.current).toBe(first);
    advanceTimers(1);
    expect(result.current).toBe(second);
    expect(first).not.toHaveBeenCalled();
    expect(second).not.toHaveBeenCalled();

    rerender({ value: first, delay: 300 });
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

function mediaQuery(initial: boolean) {
  let matches = initial;
  const listeners = new Set<() => void>();
  return {
    list: {
      get matches() {
        return matches;
      },
      addEventListener: (_type: string, callback: () => void) =>
        listeners.add(callback),
      removeEventListener: (_type: string, callback: () => void) =>
        listeners.delete(callback),
    },
    change(value: boolean) {
      matches = value;
      listeners.forEach((listener) => listener());
    },
    listeners,
  };
}

describe("web preferences", () => {
  it("changes subscriptions with the query and stops listening when disabled", () => {
    const narrow = mediaQuery(false);
    const wide = mediaQuery(false);
    const matchMedia = vi.fn(
      (query: string) => (query === "(max-width: 600px)" ? narrow : wide).list,
    );
    vi.stubGlobal("matchMedia", matchMedia);
    const { result, rerender } = renderHook<boolean, { query?: string }>(
      ({ query }) => useMediaQuery(query),
      {
        initialProps: { query: "(max-width: 600px)" },
      },
    );
    expect(result.current).toBe(false);
    act(() => narrow.change(true));
    expect(result.current).toBe(true);
    rerender({ query: "(min-width: 800px)" });
    expect(result.current).toBe(false);
    expect(narrow.listeners.size).toBe(0);
    act(() => wide.change(true));
    expect(result.current).toBe(true);
    rerender({});
    expect(result.current).toBe(false);
    expect(wide.listeners.size).toBe(0);
    expect(matchMedia.mock.calls).toEqual([
      ["(max-width: 600px)"],
      ["(min-width: 800px)"],
    ]);
  });

  it("renders the server snapshot without calling matchMedia and falls back when unavailable", () => {
    const matchMedia = vi.fn();
    vi.stubGlobal("matchMedia", matchMedia);
    function Probe() {
      return (
        <output>{String(useMediaQuery("(min-width: 800px)", true))}</output>
      );
    }
    expect(renderToString(<Probe />)).toBe("<output>true</output>");
    expect(matchMedia).not.toHaveBeenCalled();
    vi.stubGlobal("matchMedia", undefined);
    const { result } = renderHook(() =>
      useMediaQuery("(min-width: 800px)", true),
    );
    expect(result.current).toBe(false);
  });

  it("listens for reduced-motion changes and removes the listener on unmount", () => {
    const motion = mediaQuery(true);
    const matchMedia = vi.fn(() => motion.list);
    vi.stubGlobal("matchMedia", matchMedia);
    const { result, unmount } = renderHook(useReducedMotion);
    expect(matchMedia).toHaveBeenCalledWith("(prefers-reduced-motion: reduce)");
    expect(result.current).toBe(true);
    act(() => motion.change(false));
    expect(result.current).toBe(false);
    unmount();
    expect(motion.listeners.size).toBe(0);
  });
});
