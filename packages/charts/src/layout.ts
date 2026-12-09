import { lightTheme } from "@lucarix/tokens";
import type { Theme } from "@lucarix/tokens";
import type {
  CartesianChartProps,
  ChartProps,
  CircularChartProps,
  DonutChartProps,
  SparklineProps,
} from "./types.js";

type Point = readonly [number, number];
type PathMark = {
  kind: "path";
  d: string;
  fill: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  opacity?: number;
};
type RectMark = {
  kind: "rect";
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  opacity?: number;
};
type CircleMark = {
  kind: "circle";
  cx: number;
  cy: number;
  r: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
};
type LineMark = {
  kind: "line";
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke: string;
  strokeWidth: number;
};
type TextMark = {
  kind: "text";
  x: number;
  y: number;
  fill: string;
  text: string;
  fontSize: number;
  textAnchor: "start" | "middle" | "end";
};
export type Mark = PathMark | RectMark | CircleMark | LineMark | TextMark;

export interface ChartLayout {
  width: number;
  height: number;
  marks: Mark[];
  legend: { label: string; color: string; value?: string }[];
  empty?: string;
}

type CartesianKind = "line" | "area" | "bar";
const plotWidth = 384;
const plotHeight = 208;

function palette(theme: Theme) {
  const colors = theme.colors;
  const accents =
    theme.colorScheme === "dark"
      ? ["#C4B5FD", "#5EEAD4", "#F9A8D4"]
      : ["#6D28D9", "#0F766E", "#BE185D"];
  const candidates = [
    colors.primary,
    colors.info,
    colors.warning,
    colors.success,
    colors.danger,
    ...accents,
  ];
  return [
    ...new Map(
      candidates.map((color) => [color.trim().toLowerCase(), color]),
    ).values(),
  ];
}

function finite(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function rounded(value: number) {
  return Math.round(value * 1000) / 1000;
}

function coordinate([x, y]: Point) {
  return `${rounded(x)} ${rounded(y)}`;
}

function compactLabel(value: string, limit: number) {
  const characters = Array.from(value);
  return characters.length > limit
    ? characters.slice(0, limit - 1).join("") + "…"
    : value;
}

function formatNumber(value: number) {
  const size = Math.abs(value);
  if (size >= 1e15 || (size !== 0 && size < 0.001))
    return value.toExponential(1);
  const units = [
    [1e12, "T"],
    [1e9, "B"],
    [1e6, "M"],
    [1e3, "k"],
  ] as const;
  const unit = units.find(([scale]) => size >= scale);
  return unit
    ? `${Number((value / unit[0]).toFixed(1))}${unit[1]}`
    : String(Number(value.toFixed(3)));
}

function emptyLayout(
  props: ChartProps,
  width: number,
  height: number,
): ChartLayout {
  const theme = props.theme ?? lightTheme;
  const empty = props.emptyLabel ?? "No chart data";
  return {
    width,
    height,
    empty,
    legend: [],
    marks: [
      {
        kind: "text",
        x: width / 2,
        y: height / 2 + 4,
        fill: theme.colors.foregroundMuted,
        text: empty,
        fontSize: 12,
        textAnchor: "middle",
      },
    ],
  };
}

function bounds(
  values: Iterable<number | null | undefined>,
  includeZero: boolean,
) {
  let minimum = includeZero ? 0 : Infinity;
  let maximum = includeZero ? 0 : -Infinity;
  let count = 0;
  for (const value of values) {
    if (!finite(value)) continue;
    minimum = Math.min(minimum, value);
    maximum = Math.max(maximum, value);
    count += 1;
  }
  if (minimum === maximum && count) {
    if (minimum === 0) maximum = 1;
    else if (minimum > 0) minimum = 0;
    else maximum = 0;
  }
  // Normalize first so the span of very large signed values stays finite.
  const scale = Math.max(Math.abs(minimum), Math.abs(maximum));
  const start = minimum / scale;
  const end = maximum / scale;
  return {
    minimum,
    maximum,
    count,
    ratio: (value: number) => (value / scale - start) / (end - start),
  };
}

function connectedSegments(points: readonly (Point | null)[]) {
  const segments: Point[][] = [];
  let segment: Point[] = [];
  for (const point of points) {
    if (point) segment.push(point);
    else if (segment.length) {
      segments.push(segment);
      segment = [];
    }
  }
  if (segment.length) segments.push(segment);
  return segments;
}

function trace(points: readonly Point[]) {
  return points
    .map((point, index) => (index === 0 ? "M" : "L") + coordinate(point))
    .join(" ");
}

export function cartesianLayout(
  kind: CartesianKind,
  props: CartesianChartProps,
): ChartLayout {
  const {
    data,
    series,
    theme = lightTheme,
    direction = "ltr",
    formatValue = formatNumber,
    highlightedIndex,
    showLegend = true,
  } = props;
  const samples = series.map(({ key }) =>
    data.map(({ values }) => values[key]),
  );
  const domain = bounds(samples.flat(), true);
  if (!domain.count) return emptyLayout(props, plotWidth, plotHeight);

  const rtl = direction === "rtl";
  const left = rtl ? 12 : 60;
  const right = rtl ? plotWidth - 60 : plotWidth - 12;
  const top = 14;
  const bottom = 174;
  const width = right - left;
  const band = width / data.length;
  const x = (index: number) =>
    rtl ? right - band * (index + 0.5) : left + band * (index + 0.5);
  const y = (value: number) => bottom - domain.ratio(value) * (bottom - top);
  const baseline = y(0);
  const colors = palette(theme);
  const marks: Mark[] = [];
  const gridColor = theme.colors.border;
  const labelColor = theme.colors.foregroundMuted;

  for (let step = 0; step <= 4; step += 1) {
    const proportion = step / 4;
    const tick =
      domain.minimum * (1 - proportion) + domain.maximum * proportion;
    const tickY = bottom - (bottom - top) * proportion;
    marks.push(
      {
        kind: "line",
        x1: left,
        x2: right,
        y1: tickY,
        y2: tickY,
        stroke: gridColor,
        strokeWidth: 1,
      },
      {
        kind: "text",
        x: rtl ? right + 6 : left - 6,
        y: tickY + 4,
        fill: labelColor,
        text: formatValue(tick),
        textAnchor: rtl ? "start" : "end",
        fontSize: 13,
      },
    );
  }
  const labelCount = Math.min(5, data.length);
  for (let index = 0; index < labelCount; index += 1) {
    const slot =
      labelCount === 1
        ? 0
        : Math.round((index * (data.length - 1)) / (labelCount - 1));
    marks.push({
      kind: "text",
      x: x(slot),
      y: bottom + 23,
      fill: labelColor,
      text: compactLabel(data[slot]!.label, 9),
      textAnchor: "middle",
      fontSize: 13,
    });
  }
  if (domain.minimum < 0 && domain.maximum > 0) {
    marks.push({
      kind: "line",
      x1: left,
      x2: right,
      y1: baseline,
      y2: baseline,
      stroke: theme.colors.borderStrong,
      strokeWidth: 1,
    });
  }
  const selectedIndex =
    highlightedIndex !== undefined &&
    Number.isInteger(highlightedIndex) &&
    highlightedIndex >= 0 &&
    highlightedIndex < data.length
      ? highlightedIndex
      : undefined;
  if (selectedIndex !== undefined && kind !== "bar") {
    marks.push({
      kind: "line",
      x1: x(selectedIndex),
      x2: x(selectedIndex),
      y1: top,
      y2: bottom,
      stroke: theme.colors.borderStrong,
      strokeWidth: 1,
    });
  }

  const legend: ChartLayout["legend"] = [];
  const groupWidth = Math.min(band * 0.84, series.length * 26);
  const barWidth = groupWidth / series.length;
  series.forEach(({ color, label }, seriesIndex) => {
    const ink = color ?? colors[seriesIndex % colors.length]!;
    if (showLegend) legend.push({ label, color: ink });
    const values = samples[seriesIndex]!;
    if (kind === "bar") {
      values.forEach((value, index) => {
        if (!finite(value) || value === 0) return;
        const slot = rtl ? series.length - 1 - seriesIndex : seriesIndex;
        const valueY = y(value);
        marks.push({
          kind: "rect",
          x: x(index) - groupWidth / 2 + (slot + 0.15) * barWidth,
          y: Math.min(valueY, baseline),
          width: barWidth * 0.7,
          height: Math.abs(baseline - valueY),
          fill: ink,
          opacity:
            selectedIndex !== undefined && selectedIndex !== index ? 0.68 : 1,
        });
      });
      return;
    }

    const points = values.map((value, index): Point | null =>
      finite(value) ? [x(index), y(value)] : null,
    );
    for (const segment of connectedSegments(points)) {
      const first = segment[0]!;
      const last = segment[segment.length - 1]!;
      if (segment.length === 1) {
        marks.push({
          kind: "circle",
          cx: first[0],
          cy: first[1],
          r: 3,
          fill: ink,
        });
        continue;
      }
      const d = trace(segment);
      if (kind === "area") {
        marks.push({
          kind: "path",
          d: `${d} L${coordinate([last[0], baseline])} L${coordinate([first[0], baseline])} Z`,
          fill: ink,
          fillOpacity: 0.18,
        });
      }
      marks.push({
        kind: "path",
        d,
        fill: "none",
        stroke: ink,
        strokeWidth: 2.2,
        ...(seriesIndex % 2 === 1 ? { strokeDasharray: "5 3" } : {}),
      });
    }
    if (selectedIndex !== undefined) {
      const selected = points[selectedIndex];
      if (selected)
        marks.push({
          kind: "circle",
          cx: selected[0],
          cy: selected[1],
          r: 4,
          fill: ink,
          stroke: theme.colors.surface,
          strokeWidth: 1.5,
        });
    }
  });
  return { width: plotWidth, height: plotHeight, marks, legend };
}

const center: Point = [100, 100];
const outerRadius = 82;

function polar(angle: number, radius: number): Point {
  return [
    center[0] + radius * Math.cos(angle),
    center[1] + radius * Math.sin(angle),
  ];
}

function slicePath(start: number, end: number, inner: number) {
  const middle = (start + end) / 2;
  const arc = (radius: number, sweep: number, angle: number) =>
    ` A${radius} ${radius} 0 0 ${sweep} ${coordinate(polar(angle, radius))}`;
  const outline =
    `M${coordinate(polar(start, outerRadius))}` +
    arc(outerRadius, 1, middle) +
    arc(outerRadius, 1, end);
  if (!inner) return outline + ` L${coordinate(center)} Z`;
  return (
    outline +
    ` L${coordinate(polar(end, inner))}` +
    arc(inner, 0, middle) +
    arc(inner, 0, start) +
    " Z"
  );
}

export function circularLayout(
  props: CircularChartProps | DonutChartProps,
  donut: boolean,
): ChartLayout {
  const {
    data,
    theme = lightTheme,
    showLegend = true,
    highlightedIndex,
    formatValue = formatNumber,
  } = props;
  const values = data.map(({ value }) =>
    finite(value) && value > 0 ? value : 0,
  );
  const maximum = values.reduce((max, value) => Math.max(max, value), 0);
  if (!maximum) return emptyLayout(props, 200, 200);
  const normalized = values.map((value) => value / maximum);
  const sum = normalized.reduce((total, value) => total + value, 0);
  const total = values.reduce((accumulator, value) => accumulator + value, 0);
  const colors = palette(theme);
  const marks: Mark[] = [];
  const legend: ChartLayout["legend"] = [];
  const hasHighlight =
    highlightedIndex !== undefined && (values[highlightedIndex] ?? 0) > 0;
  let angle = -Math.PI / 2;
  data.forEach(({ color, label }, index) => {
    const value = values[index]!;
    if (!value) return;
    const end = angle + (normalized[index]! / sum) * Math.PI * 2;
    const ink = color ?? colors[index % colors.length]!;
    if (normalized[index] === sum) {
      marks.push(
        donut
          ? {
              kind: "circle",
              cx: center[0],
              cy: center[1],
              r: 67,
              fill: "none",
              stroke: ink,
              strokeWidth: 30,
            }
          : {
              kind: "circle",
              cx: center[0],
              cy: center[1],
              r: outerRadius,
              fill: ink,
            },
      );
    } else if (end > angle) {
      marks.push({
        kind: "path",
        d: slicePath(angle, end, donut ? 52 : 0),
        fill: ink,
        stroke: theme.colors.surface,
        strokeWidth: 1.5,
        opacity: !hasHighlight || highlightedIndex === index ? 1 : 0.68,
      });
    }
    angle = end;
    if (showLegend)
      legend.push({ label, color: ink, value: formatValue(value) });
  });
  if (donut) {
    const customLabel = "centerLabel" in props ? props.centerLabel : undefined;
    const text =
      customLabel ?? (Number.isFinite(total) ? formatValue(total) : "");
    if (text)
      marks.push({
        kind: "text",
        x: center[0],
        y: center[1] + 6,
        fill: theme.colors.foreground,
        text: compactLabel(text, 10),
        textAnchor: "middle",
        fontSize: 18,
      });
  }
  return { width: 200, height: 200, marks, legend };
}

export function sparklineLayout(props: SparklineProps): ChartLayout {
  const {
    theme = lightTheme,
    values,
    color = theme.colors.primary,
    direction = "ltr",
  } = props;
  const width = 200;
  const height = 52;
  const domain = bounds(values, false);
  if (!domain.count) return emptyLayout(props, width, height);
  const points = values.map((value, index): Point | null => {
    if (!finite(value)) return null;
    const start =
      values.length === 1 ? width / 2 : 5 + (190 * index) / (values.length - 1);
    return [
      direction === "rtl" ? width - start : start,
      46 - 40 * domain.ratio(value),
    ];
  });
  const marks = connectedSegments(points).map((segment): Mark => {
    const first = segment[0]!;
    return segment.length === 1
      ? { kind: "circle", cx: first[0], cy: first[1], r: 3, fill: color }
      : {
          kind: "path",
          d: trace(segment),
          fill: "none",
          stroke: color,
          strokeWidth: 2.5,
        };
  });
  return { width, height, marks, legend: [] };
}
