// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { Motion } from "../src/native.js";

const driver = vi.hoisted(() => ({
  start: vi.fn(),
  stop: vi.fn(),
  setValue: vi.fn(),
  reduced: false,
  timing: vi.fn(),
}));
vi.mock("@lucarix/hooks/native", () => ({
  useReducedMotion: () => driver.reduced,
}));
vi.mock("react-native", () => ({
  Easing: { bezier: vi.fn() },
  Animated: {
    Value: class {
      setValue = driver.setValue;
      interpolate = vi.fn();
    },
    timing: driver.timing,
    View: ({
      children,
      pointerEvents,
      accessibilityElementsHidden,
    }: {
      children: ReactNode;
      pointerEvents: string;
      accessibilityElementsHidden: boolean;
    }) => (
      <div
        aria-hidden={accessibilityElementsHidden}
        data-pointer={pointerEvents}
      >
        {children}
      </div>
    ),
  },
}));

it("stops an interrupted native transition and responds to reduced motion", () => {
  driver.timing.mockReturnValue({ start: driver.start, stop: driver.stop });
  const view = render(
    <Motion visible preset="slide">
      Details
    </Motion>,
  );
  view.rerender(
    <Motion visible={false} preset="slide" duration={250}>
      Details
    </Motion>,
  );
  expect(driver.timing).toHaveBeenLastCalledWith(
    expect.anything(),
    expect.objectContaining({
      duration: 250,
      toValue: 0,
      useNativeDriver: true,
    }),
  );
  const node = view.getByText("Details");
  expect(node.getAttribute("aria-hidden")).toBe("true");
  expect(node.getAttribute("data-pointer")).toBe("none");
  driver.stop.mockClear();
  driver.reduced = true;
  view.rerender(<Motion visible>Details</Motion>);
  expect(driver.stop).toHaveBeenCalledTimes(1);
  expect(driver.setValue).toHaveBeenCalledWith(1);
  expect(node.getAttribute("aria-hidden")).toBe("false");
  view.unmount();
});
