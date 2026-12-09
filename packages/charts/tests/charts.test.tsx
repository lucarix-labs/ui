import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { resolveTheme } from "@lucarix/tokens";
import {
  cartesianLayout,
  circularLayout,
  sparklineLayout,
} from "../src/layout.js";
import {
  AreaChart,
  BarChart,
  DonutChart,
  LineChart,
  PieChart,
  Sparkline,
} from "../src/web.js";

const data = [
  { label: "January", values: { reports: -12, exports: 7 } },
  { label: "February", values: { reports: 10, exports: 0 } },
  { label: "March", values: { reports: 30, exports: 15 } },
];
const series = [
  { key: "reports", label: "Reports" },
  { key: "exports", label: "Exports" },
];
const traffic = [
  { label: "Scheduled", value: 75 },
  { label: "Manual", value: 25 },
];
const cartesian = { label: "Report activity", data, series };

describe("shared chart geometry", () => {
  it("keeps series colors distinct when a theme shares a primary and info color", () => {
    const theme = resolveTheme({ preset: "ocean", colorScheme: "light" });
    const chart = cartesianLayout("line", { ...cartesian, theme });
    expect(new Set(chart.legend.map(({ color }) => color)).size).toBe(2);
    expect(chart.marks.filter((mark) => mark.kind === "path")).toEqual([
      expect.objectContaining({ stroke: chart.legend[0]?.color }),
      expect.objectContaining({
        stroke: chart.legend[1]?.color,
        strokeDasharray: "5 3",
      }),
    ]);
  });
  it("groups series around category centers and draws signed values from zero", () => {
    const chart = cartesianLayout("bar", { ...cartesian, highlightedIndex: 1 });
    const bars = chart.marks.filter((mark) => mark.kind === "rect");
    expect(bars).toHaveLength(5);
    expect(bars[0]!.y).toBeCloseTo(bars[1]!.y + bars[1]!.height);
    expect(bars[0]!.y).toBeCloseTo(bars[3]!.y + bars[3]!.height);
    expect(bars[0]!.x).toBeLessThan(bars[3]!.x);
    expect(bars.map(({ opacity }) => opacity)).toEqual([
      0.68, 1, 0.68, 0.68, 0.68,
    ]);
  });

  it("mirrors category positions and grouped series order in RTL", () => {
    const ltr = cartesianLayout("bar", cartesian);
    const rtl = cartesianLayout("bar", { ...cartesian, direction: "rtl" });
    const barLtr = ltr.marks.find((mark) => mark.kind === "rect")!;
    const barRtl = rtl.marks.find((mark) => mark.kind === "rect")!;
    expect(barLtr.x + barRtl.x + barLtr.width).toBeCloseTo(ltr.width);
    const januaryX = (layout: typeof ltr) =>
      layout.marks.find(
        (mark) => mark.kind === "text" && mark.text === "January",
      );
    expect(januaryX(ltr)).toMatchObject({ x: 112 });
    expect(januaryX(rtl)).toMatchObject({ x: 272 });
  });

  it("breaks the line at missing values and draws an isolated sample", () => {
    const chart = cartesianLayout("line", {
      ...cartesian,
      series: series.slice(0, 1),
      data: [
        data[0]!,
        { label: "Missing", values: { reports: null } },
        ...data.slice(1),
      ],
    });
    expect(chart.marks.filter((mark) => mark.kind === "path")).toHaveLength(1);
    expect(chart.marks.filter((mark) => mark.kind === "circle")).toHaveLength(
      1,
    );
  });

  it("closes area fills and supports token themes and custom axis formatting", () => {
    const theme = resolveTheme({
      colorScheme: "dark",
      overrides: { colors: { primary: "#7654FF" } },
    });
    const chart = cartesianLayout("area", {
      ...cartesian,
      theme,
      formatValue: (value) => `${value} reports`,
      showLegend: false,
    });
    expect(chart.marks).toContainEqual(
      expect.objectContaining({
        kind: "path",
        fill: "#7654FF",
        d: expect.stringMatching(/Z$/),
      }),
    );
    expect(chart.marks).toContainEqual(
      expect.objectContaining({
        kind: "text",
        fill: theme.colors.foregroundMuted,
        text: "30 reports",
      }),
    );
    expect(chart.legend).toEqual([]);
  });

  it("keeps geometry finite for both signed and radial values near the number limit", () => {
    const chart = cartesianLayout("line", {
      ...cartesian,
      series: series.slice(0, 1),
      data: [
        { label: "Low", values: { reports: -Number.MAX_VALUE } },
        { label: "High", values: { reports: Number.MAX_VALUE } },
      ],
    });
    const path = chart.marks.find((mark) => mark.kind === "path");
    expect(path?.d).toMatch(/^M.* 174 L.* 14$/);
    const donut = circularLayout(
      {
        label: "Large totals",
        data: [
          { label: "First", value: Number.MAX_VALUE },
          { label: "Second", value: Number.MAX_VALUE },
        ],
      },
      true,
    );
    expect(donut.marks.filter((mark) => mark.kind === "path")).toHaveLength(2);
    expect(JSON.stringify(donut.marks)).not.toMatch(/NaN|Infinity/);
  });

  it("keeps positive slices, draws a full ring for one slice and formats its label", () => {
    const donut = circularLayout(
      {
        label: "Report sources",
        data: [
          { label: "Invalid", value: -2 },
          { label: "Manual", value: 12 },
          { label: "Missing", value: NaN },
        ],
        formatValue: (value) => `${value} jobs`,
      },
      true,
    );
    expect(donut.marks).toContainEqual(
      expect.objectContaining({
        kind: "circle",
        fill: "none",
        r: 67,
        strokeWidth: 30,
      }),
    );
    expect(donut.marks).toContainEqual(
      expect.objectContaining({ kind: "text", text: "12 jobs" }),
    );
    expect(donut.legend).toEqual([
      expect.objectContaining({ label: "Manual", value: "12 jobs" }),
    ]);
  });

  it("renders an empty state when a chart has no usable data", () => {
    expect(
      cartesianLayout("line", {
        ...cartesian,
        series: [],
        emptyLabel: "Try a new range",
      }).empty,
    ).toBe("Try a new range");
    expect(
      circularLayout(
        { label: "Report sources", data: [{ label: "Manual", value: 0 }] },
        false,
      ).empty,
    ).toBe("No chart data");
    expect(
      sparklineLayout({ label: "Trend", values: [NaN, null, Infinity] }).empty,
    ).toBe("No chart data");
  });

  it("renders a sparkline for constant values and a single point", () => {
    const single = sparklineLayout({ label: "Trend", values: [0] });
    expect(single.marks).toEqual([
      expect.objectContaining({ kind: "circle", cx: 100 }),
    ]);
    expect(
      sparklineLayout({ label: "Trend", values: [8, 8, 8] }).marks[0],
    ).toMatchObject({ kind: "path", d: "M5 6 L100 6 L195 6" });
  });
});

describe("React charts", () => {
  it("server-renders all six chart types with a descriptive accessible image", () => {
    const markup = [
      createElement(LineChart, cartesian),
      createElement(AreaChart, cartesian),
      createElement(BarChart, cartesian),
      createElement(PieChart, { label: "Channels", data: traffic }),
      createElement(DonutChart, {
        label: "Channel shares",
        data: traffic,
        centerLabel: "100 total",
      }),
      createElement(Sparkline, {
        label: "Recent reports",
        values: [10, 6, 12],
        description: "Reports rose after a dip.",
      }),
    ]
      .map((chart) => renderToStaticMarkup(chart))
      .join("");
    expect(markup.match(/role="img"/g)).toHaveLength(6);
    expect(markup).toContain('aria-label="Report activity"');
    expect(markup).toContain("<desc>Reports rose after a dip.</desc>");
    expect(markup).toContain("100 total");
    expect(markup).toContain("Scheduled · 75");
    expect(markup).not.toMatch(/NaN|Infinity/);
  });
});
