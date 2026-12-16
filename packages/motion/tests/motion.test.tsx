// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import { Motion } from "../src/web.js";
import { transition } from "../src/shared.js";

it("renders on the server and preserves child state while hidden", () => {
  expect(renderToString(<Motion visible={false}>Saved</Motion>)).toContain(
    'aria-hidden="true"',
  );
  const view = render(
    <Motion visible preset="slide">
      <input />
    </Motion>,
  );
  const field = view.getByRole("textbox");
  view.rerender(
    <Motion visible={false} preset="slide" distance={27}>
      <input />
    </Motion>,
  );
  expect(field.parentElement?.style.transform).toContain("27px");
  expect(view.queryByRole("textbox")).toBeNull();
  expect(field.parentElement?.hasAttribute("inert")).toBe(true);
  view.rerender(
    <Motion visible reducedMotion>
      <input />
    </Motion>,
  );
  expect(view.getByRole("textbox")).toBe(field);
  expect(field.parentElement?.hasAttribute("inert")).toBe(false);
  expect(field.parentElement?.style.transition).toContain("opacity 0ms");
  view.unmount();
});

it("always honors system motion preferences and clamps invalid durations", () => {
  expect(
    transition({ visible: true, preset: "scale", reducedMotion: false }, true),
  ).toMatchObject({ scale: 0.94, duration: 0 });
  expect(transition({ visible: false, duration: -10 }, false).duration).toBe(0);
});
