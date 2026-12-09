import type { Theme } from "@lucarix/tokens";

export interface ChartProps {
  /** Screen reader name for the chart. */
  label: string;
  /** Summarize trends or values that matter. */
  description?: string;
  theme?: Theme;
  emptyLabel?: string;
  testID?: string;
}

export interface ChartDatum {
  label: string;
  values: Readonly<Record<string, number | null | undefined>>;
}

export interface ChartSeries {
  key: string;
  label: string;
  color?: string;
}

export interface CartesianChartProps extends ChartProps {
  data: readonly ChartDatum[];
  series: readonly ChartSeries[];
  direction?: "ltr" | "rtl";
  showLegend?: boolean;
  highlightedIndex?: number;
  formatValue?: (value: number) => string;
}

export interface ChartSlice {
  label: string;
  value: number;
  color?: string;
}

export interface CircularChartProps extends ChartProps {
  data: readonly ChartSlice[];
  showLegend?: boolean;
  highlightedIndex?: number;
  formatValue?: (value: number) => string;
}

export interface DonutChartProps extends CircularChartProps {
  centerLabel?: string;
}

export interface SparklineProps extends ChartProps {
  values: readonly (number | null)[];
  color?: string;
  direction?: "ltr" | "rtl";
}
