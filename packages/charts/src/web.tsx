import { lightTheme } from "@lucarix/tokens";
import { cartesianLayout, circularLayout, sparklineLayout } from "./layout.js";
import type { ChartLayout, Mark } from "./layout.js";
import type {
  CartesianChartProps,
  ChartProps,
  CircularChartProps,
  DonutChartProps,
  SparklineProps,
} from "./types.js";

export type * from "./types.js";

function draw(mark: Mark, index: number) {
  switch (mark.kind) {
    case "path": {
      const { kind, ...props } = mark;
      return (
        <path
          key={kind + index}
          strokeLinecap="round"
          strokeLinejoin="round"
          {...props}
        />
      );
    }
    case "rect": {
      const { kind, ...props } = mark;
      return <rect key={kind + index} {...props} />;
    }
    case "circle": {
      const { kind, ...props } = mark;
      return <circle key={kind + index} {...props} />;
    }
    case "line": {
      const { kind, ...props } = mark;
      return <line key={kind + index} {...props} />;
    }
    case "text": {
      const { kind, text, ...props } = mark;
      return (
        <text key={kind + index} {...props}>
          {text}
        </text>
      );
    }
  }
}

function ChartDrawing({
  options,
  layout,
}: {
  options: ChartProps & { direction?: "ltr" | "rtl" };
  layout: ChartLayout;
}) {
  const { theme = lightTheme, label, description, testID, direction } = options;
  const summary = [description, layout.empty].filter(Boolean).join(" ");
  return (
    <div
      dir={direction}
      style={{
        minWidth: 0,
        color: theme.colors.foreground,
        fontFamily: theme.typography.fontFamily.body ?? "system-ui, sans-serif",
      }}
    >
      <svg
        role="img"
        aria-label={label}
        data-testid={testID}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        style={{
          display: "block",
          width: "100%",
          height: "auto",
          marginInline: "auto",
          maxWidth: layout.width === layout.height ? 240 : undefined,
        }}
      >
        {summary && <desc>{summary}</desc>}
        {layout.marks.map(draw)}
      </svg>
      {layout.legend.length > 0 && (
        <ul
          role="list"
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: theme.spacing.sm,
            listStyle: "none",
            padding: 0,
            margin: 0,
            fontSize: theme.typography.fontSize.sm,
          }}
        >
          {layout.legend.map(({ label: name, color, value }, index) => (
            <li
              key={index}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: theme.spacing.xs,
                minWidth: 0,
                overflowWrap: "anywhere",
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 10,
                  height: 10,
                  flexShrink: 0,
                  borderRadius: "50%",
                  backgroundColor: color,
                }}
              />
              <span>{value === undefined ? name : `${name} · ${value}`}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function LineChart(props: CartesianChartProps) {
  return (
    <ChartDrawing options={props} layout={cartesianLayout("line", props)} />
  );
}

export function AreaChart(props: CartesianChartProps) {
  return (
    <ChartDrawing options={props} layout={cartesianLayout("area", props)} />
  );
}

export function BarChart(props: CartesianChartProps) {
  return (
    <ChartDrawing options={props} layout={cartesianLayout("bar", props)} />
  );
}

export function PieChart(props: CircularChartProps) {
  return <ChartDrawing options={props} layout={circularLayout(props, false)} />;
}

export function DonutChart(props: DonutChartProps) {
  return <ChartDrawing options={props} layout={circularLayout(props, true)} />;
}

export function Sparkline(props: SparklineProps) {
  return <ChartDrawing options={props} layout={sparklineLayout(props)} />;
}
