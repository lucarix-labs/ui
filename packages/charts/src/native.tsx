import { lightTheme } from "@lucarix/tokens";
import { I18nManager, StyleSheet, Text, View } from "react-native";
import Svg, {
  Circle,
  Line,
  Path,
  Rect,
  Text as SvgText,
} from "react-native-svg";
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
        <Path
          key={kind + index}
          strokeLinecap="round"
          strokeLinejoin="round"
          {...props}
        />
      );
    }
    case "rect": {
      const { kind, ...props } = mark;
      return <Rect key={kind + index} {...props} />;
    }
    case "circle": {
      const { kind, ...props } = mark;
      return <Circle key={kind + index} {...props} />;
    }
    case "line": {
      const { kind, ...props } = mark;
      return <Line key={kind + index} {...props} />;
    }
    case "text": {
      const { kind, text, ...props } = mark;
      return (
        <SvgText key={kind + index} {...props}>
          {text}
        </SvgText>
      );
    }
  }
}

const styles = StyleSheet.create({
  frame: { width: "100%", alignSelf: "center" },
  legend: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center" },
  entry: { flexDirection: "row", alignItems: "center", maxWidth: "100%" },
  swatch: { width: 10, height: 10, borderRadius: 5 },
  label: { flexShrink: 1 },
});
const systemDirection = I18nManager.isRTL ? "rtl" : "ltr";

function ChartDrawing({
  options,
  layout,
}: {
  options: ChartProps & { direction?: "ltr" | "rtl" };
  layout: ChartLayout;
}) {
  const {
    theme = lightTheme,
    label,
    description,
    testID,
    direction = systemDirection,
  } = options;
  const name = [label, description, layout.empty].filter(Boolean).join(". ");
  return (
    <View style={{ direction }}>
      <View
        style={[
          styles.frame,
          { aspectRatio: layout.width / layout.height },
          layout.width === layout.height && { maxWidth: 240 },
        ]}
      >
        <Svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          accessible
          accessibilityRole="image"
          accessibilityLabel={name}
          {...(testID === undefined ? {} : { testID })}
        >
          {layout.marks.map(draw)}
        </Svg>
      </View>
      {layout.legend.length > 0 && (
        <View style={[styles.legend, { gap: theme.spacing.sm }]}>
          {layout.legend.map(({ label: text, color, value }, index) => (
            <View key={index} style={[styles.entry, { gap: theme.spacing.xs }]}>
              <View style={[styles.swatch, { backgroundColor: color }]} />
              <Text
                style={[
                  styles.label,
                  {
                    color: theme.colors.foreground,
                    fontSize: theme.typography.fontSize.sm,
                    fontFamily: theme.typography.fontFamily.body ?? undefined,
                  },
                ]}
              >
                {value === undefined ? text : `${text} · ${value}`}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

export function LineChart(props: CartesianChartProps) {
  return (
    <ChartDrawing
      options={props}
      layout={cartesianLayout("line", { direction: systemDirection, ...props })}
    />
  );
}

export function AreaChart(props: CartesianChartProps) {
  return (
    <ChartDrawing
      options={props}
      layout={cartesianLayout("area", { direction: systemDirection, ...props })}
    />
  );
}

export function BarChart(props: CartesianChartProps) {
  return (
    <ChartDrawing
      options={props}
      layout={cartesianLayout("bar", { direction: systemDirection, ...props })}
    />
  );
}

export function PieChart(props: CircularChartProps) {
  return <ChartDrawing options={props} layout={circularLayout(props, false)} />;
}

export function DonutChart(props: DonutChartProps) {
  return <ChartDrawing options={props} layout={circularLayout(props, true)} />;
}

export function Sparkline(props: SparklineProps) {
  return (
    <ChartDrawing
      options={props}
      layout={sparklineLayout({ direction: systemDirection, ...props })}
    />
  );
}
