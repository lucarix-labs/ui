// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { textRule, useOptionList } from "../src/index.js";
import type { OptionPage, OptionRequest } from "../src/index.js";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("shared field behavior", () => {
  it("validates optional and required email and respects a custom message", () => {
    const optional = textRule({ type: "email" });
    expect(optional("")).toBeUndefined();
    expect(optional("user+ui@example.co.in")).toBeUndefined();
    expect(optional("test@company")).toBeUndefined();
    for (const bad of ["bad", "a@@b", "a@-b.com", "a@localhost.", "a@b c"]) {
      expect(optional(bad)).toContain("email");
    }
    expect(
      textRule({ required: true, messages: { required: "Missing" } })("   "),
    ).toBe("Missing");
    expect(textRule({ minLength: 2 })("x")).toContain("2");
    expect(textRule({ maxLength: 3 })("four")).toContain("3");
    expect(
      textRule({ validate: (text) => (text === "x" ? "Taken" : undefined) })(
        "x",
      ),
    ).toBe("Taken");
  });
  it("filters aliases and accents, resets the page and keeps the selected label", () => {
    const options = [
      { label: "Chennai", value: "in", keywords: ["Madras"] },
      { label: "São Paulo", value: "br" },
    ];
    const { result, rerender } = renderHook(
      (source: typeof options) =>
        useOptionList({ options: source, pageSize: 1 }, "br", true),
      { initialProps: options },
    );
    act(() => result.current.goTo(2));
    expect(result.current.page).toBe(2);
    act(() => result.current.search("  Madras  "));
    expect(result.current.page).toBe(1);
    expect(result.current.items[0]?.value).toBe("in");
    expect(result.current.selected?.label).toBe("São Paulo");
    act(() => result.current.search("sao"));
    expect(result.current.items[0]?.value).toBe("br");
    rerender([]);
    expect(result.current.selected?.label).toBe("São Paulo");
  });
  it("debounces queries, ignores late results and aborts when closed", async () => {
    vi.useFakeTimers();
    const pending: {
      request: OptionRequest;
      resolve: (page: OptionPage) => void;
    }[] = [];
    const loadOptions = (request: OptionRequest) =>
      new Promise<OptionPage>((resolve) => pending.push({ request, resolve }));
    const { result, rerender } = renderHook(
      (open: boolean) =>
        useOptionList(
          { options: [], pageSize: 2, loadOptions, debounceMs: 100 },
          null,
          open,
        ),
      { initialProps: false },
    );
    await act(() => vi.advanceTimersByTimeAsync(200));
    expect(pending).toHaveLength(0);
    rerender(true);
    await act(() => vi.advanceTimersByTimeAsync(0));
    act(() => {
      result.current.search("c");
      result.current.search("che");
    });
    expect(pending[0]?.request.signal.aborted).toBe(true);
    await act(() => vi.advanceTimersByTimeAsync(99));
    expect(pending).toHaveLength(1);
    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(pending[1]?.request).toMatchObject({
      query: "che",
      page: 1,
      pageSize: 2,
    });
    await act(async () =>
      pending[1]?.resolve({
        options: [{ label: "Chennai", value: "maa" }],
        total: 4,
      }),
    );
    await act(async () => pending[0]?.resolve({ options: [], total: 0 }));
    expect(result.current.items[0]?.value).toBe("maa");
    expect(result.current.query).toBe("che");
    act(() => result.current.goTo(2));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(pending[2]?.request.page).toBe(2);
    rerender(false);
    expect(pending[2]?.request.signal.aborted).toBe(true);
  });
  it("retries a remote failure without losing the filter", async () => {
    vi.useFakeTimers();
    const loadOptions = vi
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({ options: [], total: 0 });
    const { result } = renderHook(() =>
      useOptionList({ options: [], loadOptions }, null, true),
    );
    act(() => result.current.search("team"));
    await act(() => vi.advanceTimersByTimeAsync(250));
    expect(result.current.failed).toBe(true);
    act(() => result.current.retry());
    await act(() => vi.advanceTimersByTimeAsync(250));
    expect(result.current.failed).toBe(false);
    expect(result.current.query).toBe("team");
    expect(result.current.total).toBe(0);
  });
  it("uses opaque cursors across previous, retry and search", async () => {
    vi.useFakeTimers();
    const requests: OptionRequest[] = [];
    const loadOptions = async (request: OptionRequest) => {
      requests.push(request);
      if (requests.length === 2) throw new Error("offline");
      return {
        options: [{ label: "Team", value: "team" }],
        nextCursor: request.cursor ? null : "a+/=",
      };
    };
    const { result } = renderHook(() =>
      useOptionList({ options: [], loadOptions }, null, true),
    );
    const advance = () => act(() => vi.advanceTimersByTimeAsync(250));
    await advance();
    expect(result.current.pageText).toBe("Page 1");
    act(() => result.current.goTo(2));
    await advance();
    expect(result.current.failed).toBe(true);
    act(() => result.current.retry());
    await advance();
    expect(result.current.pages).toBe(2);
    act(() => result.current.goTo(1));
    await advance();
    act(() => result.current.goTo(2));
    await advance();
    act(() => result.current.search("new"));
    await advance();
    expect(requests.map((r) => r.cursor)).toEqual([
      null,
      "a+/=",
      "a+/=",
      null,
      "a+/=",
      null,
    ]);
    expect(result.current.page).toBe(1);
  });
});
