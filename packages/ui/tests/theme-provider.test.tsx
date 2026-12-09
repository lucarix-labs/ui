import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider, useTheme } from "../src/index.js";

const darkQuery = "(prefers-color-scheme: dark)";
const motionQuery = "(prefers-reduced-motion: reduce)";

function mockMedia() {
  const preferences = new Map<string, boolean>();
  const listeners = new Map<string, Set<() => void>>();

  vi.stubGlobal("matchMedia", (query: string) => {
    const callbacks = listeners.get(query) ?? new Set<() => void>();
    listeners.set(query, callbacks);

    return {
      get matches() {
        return preferences.get(query) ?? false;
      },
      addEventListener: (_event: string, callback: () => void) =>
        callbacks.add(callback),
      removeEventListener: (_event: string, callback: () => void) =>
        callbacks.delete(callback),
    };
  });

  return {
    change(query: string, matches: boolean) {
      act(() => {
        preferences.set(query, matches);
        listeners.get(query)?.forEach((callback) => callback());
      });
    },
    listenerCount: (query: string) => listeners.get(query)?.size ?? 0,
  };
}

function Probe() {
  const { mode, colorScheme, density, reducedMotion, setMode } = useTheme();

  return (
    <>
      <output>{[mode, colorScheme, density, reducedMotion].join(":")}</output>
      <button onClick={() => setMode("dark")}>Use dark</button>
      <button onClick={() => setMode("system")}>Follow system</button>
    </>
  );
}

function scope(container: HTMLElement): HTMLElement {
  const element = container.querySelector<HTMLElement>("[data-lucarix-theme]");
  if (!element) throw new Error("The theme scope was not rendered.");
  return element;
}

describe("web ThemeProvider", () => {
  let media: ReturnType<typeof mockMedia>;

  beforeEach(() => {
    media = mockMedia();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("applies scoped token variables, typography overrides, density and direction", () => {
    const { container } = render(
      <ThemeProvider
        mode="dark"
        preset="ocean"
        overrides={{
          dark: {
            colors: { foreground: "#FFFFFF" },
            spacing: { md: 18 },
            typography: { fontFamily: { body: "Inter, sans-serif" } },
          },
        }}
        dir="rtl"
        className="theme-scope"
        density="compact"
      >
        <Probe />
      </ThemeProvider>,
    );
    const root = scope(container);

    expect(root.className).toBe("theme-scope");
    expect(root.dir).toBe("rtl");
    expect(root.dataset.lucarixTheme).toBe("dark");
    expect(root.dataset.lucarixDensity).toBe("compact");
    expect(root.style.colorScheme).toBe("dark");
    expect(root.style.getPropertyValue("--lucarix-color-primary")).toBe(
      "#7DD3FC",
    );
    expect(root.style.getPropertyValue("--lucarix-color-on-primary")).toBe(
      "#0B1220",
    );
    expect(root.style.getPropertyValue("--lucarix-color-foreground")).toBe(
      "#FFFFFF",
    );
    expect(root.style.getPropertyValue("--lucarix-spacing-md")).toBe("18px");
    expect(root.style.getPropertyValue("--lucarix-font-family-body")).toBe(
      "Inter, sans-serif",
    );
    expect(root.style.getPropertyValue("--lucarix-density")).toBe("0.875");
    expect(screen.getByRole("status").textContent).toBe(
      "dark:dark:compact:false",
    );
  });

  it("follows system preferences and restores them after an uncontrolled mode change", () => {
    const onModeChange = vi.fn();
    render(
      <ThemeProvider onModeChange={onModeChange}>
        <Probe />
      </ThemeProvider>,
    );

    media.change(darkQuery, true);
    expect(screen.getByRole("status").textContent).toBe(
      "system:dark:comfortable:false",
    );
    fireEvent.click(screen.getByRole("button", { name: "Use dark" }));
    expect(media.listenerCount(darkQuery)).toBe(0);
    media.change(darkQuery, false);
    expect(screen.getByRole("status").textContent).toBe(
      "dark:dark:comfortable:false",
    );
    fireEvent.click(screen.getByRole("button", { name: "Follow system" }));
    expect(screen.getByRole("status").textContent).toBe(
      "system:light:comfortable:false",
    );
    expect(onModeChange.mock.calls).toEqual([["dark"], ["system"]]);
  });

  it("requests controlled changes and waits for the owner to apply them", () => {
    const onModeChange = vi.fn();
    const { rerender } = render(
      <ThemeProvider
        mode="light"
        defaultMode="dark"
        onModeChange={onModeChange}
      >
        <Probe />
      </ThemeProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Use dark" }));
    expect(onModeChange).toHaveBeenCalledWith("dark");
    expect(screen.getByRole("status").textContent).toBe(
      "light:light:comfortable:false",
    );

    rerender(
      <ThemeProvider mode="dark" onModeChange={onModeChange}>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByRole("status").textContent).toBe(
      "dark:dark:comfortable:false",
    );
  });

  it("zeroes motion durations while requested and unsubscribes on unmount", () => {
    const { container, unmount } = render(
      <ThemeProvider
        overrides={{ light: { motion: { duration: { normal: 225 } } } }}
      >
        <Probe />
      </ThemeProvider>,
    );
    const root = scope(container);

    expect(root.style.getPropertyValue("--lucarix-duration-normal")).toBe(
      "225ms",
    );
    media.change(motionQuery, true);
    expect(screen.getByRole("status").textContent).toBe(
      "system:light:comfortable:true",
    );
    expect(root.style.getPropertyValue("--lucarix-duration-normal")).toBe(
      "0ms",
    );
    media.change(motionQuery, false);
    expect(root.style.getPropertyValue("--lucarix-duration-normal")).toBe(
      "225ms",
    );
    unmount();
    expect(media.listenerCount(darkQuery)).toBe(0);
    expect(media.listenerCount(motionQuery)).toBe(0);
  });

  it("hydrates the server snapshot before subscribing to the browser", async () => {
    const element = (
      <ThemeProvider ssrColorScheme="dark">
        <Probe />
      </ThemeProvider>
    );
    const container = document.createElement("div");
    container.innerHTML = renderToString(element);
    expect(scope(container).dataset.lucarixTheme).toBe("dark");

    const recoverableError = vi.fn();
    let root: ReturnType<typeof hydrateRoot> | undefined;
    try {
      await act(async () => {
        root = hydrateRoot(container, element, {
          onRecoverableError: recoverableError,
        });
      });
      expect(recoverableError).not.toHaveBeenCalled();
      expect(scope(container).dataset.lucarixTheme).toBe("light");
    } finally {
      act(() => root?.unmount());
    }
  });

  it("keeps nested scopes independent and diagnoses missing providers", () => {
    const { container } = render(
      <ThemeProvider
        mode="dark"
        overrides={{ dark: { typography: { fontFamily: { body: "Inter" } } } }}
      >
        <ThemeProvider mode="light">
          <Probe />
        </ThemeProvider>
      </ThemeProvider>,
    );
    const parent = scope(container);
    expect(parent.style.getPropertyValue("--lucarix-font-family-body")).toBe(
      "Inter",
    );
    expect(
      scope(parent).style.getPropertyValue("--lucarix-font-family-body"),
    ).toBe("system-ui, sans-serif");
    expect(screen.getByRole("status").textContent).toBe(
      "light:light:comfortable:false",
    );
    expect(() => render(<Probe />)).toThrow(/ThemeProvider from @lucarix\/ui/);
  });
});
