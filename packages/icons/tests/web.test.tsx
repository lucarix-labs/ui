import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  ChevronDown,
  ChevronRight,
  Check,
} from "../src/web.js";

describe("React icons", () => {
  it("renders a non-focusable decorative SVG by default", () => {
    const markup = renderToStaticMarkup(<Check />);
    expect(markup).toContain('viewBox="0 0 24 24"');
    expect(markup).toContain('width="24" height="24"');
    expect(markup).toContain('stroke="currentColor"');
    expect(markup).toContain('aria-hidden="true"');
    expect(markup).toContain('focusable="false"');
    expect(markup).not.toContain('role="img"');
  });

  it("gives a standalone icon an accessible name and supports styling", () => {
    const markup = renderToStaticMarkup(
      <Bell
        label=" Notifications "
        size={16}
        strokeWidth={2}
        color="red"
        className="bell"
        testID="bell"
      />,
    );
    expect(markup).toContain('role="img" aria-label="Notifications"');
    expect(markup).not.toContain("aria-hidden");
    expect(markup).toContain('width="16" height="16"');
    expect(markup).toContain('stroke="red" stroke-width="2"');
    expect(markup).toContain('class="bell"');
    expect(markup).toContain('data-testid="bell"');
    expect(renderToStaticMarkup(<Bell label="   " />)).toContain(
      'aria-hidden="true"',
    );
  });

  it.each([ArrowLeft, ArrowRight, ChevronRight])(
    "mirrors a directional icon in RTL",
    (Icon) => {
      expect(renderToStaticMarkup(<Icon direction="rtl" />)).toContain(
        'transform="translate(24 0) scale(-1 1)"',
      );
      expect(renderToStaticMarkup(<Icon />)).not.toContain("transform=");
    },
  );

  it("preserves non-directional icons in RTL", () => {
    expect(renderToStaticMarkup(<ChevronDown direction="rtl" />)).toBe(
      renderToStaticMarkup(<ChevronDown />),
    );
  });
});
