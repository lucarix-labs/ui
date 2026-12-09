# @lucarix/charts

Responsive SVG charts for React, Next.js, React Native CLI, and Expo. The web and native renderers share the same data types and chart geometry.

## Install

```sh
npm install @lucarix/charts
```

Import from `@lucarix/charts` for React and Next.js. React Native apps import from `@lucarix/charts/native` and install `react-native-svg` in the app. Use your normal native autolinking setup and run CocoaPods on macOS for bare iOS. In Expo, install the SVG version for your SDK with `npx expo install react-native-svg`. [Expo SVG setup](https://docs.expo.dev/versions/latest/sdk/svg/)

## Usage

```tsx
import {
  AreaChart,
  BarChart,
  DonutChart,
  LineChart,
  PieChart,
  Sparkline,
} from "@lucarix/charts";
import type { ChartDatum, ChartSeries, ChartSlice } from "@lucarix/charts";
import { resolveTheme } from "@lucarix/tokens";

const data: readonly ChartDatum[] = [
  { label: "January", values: { reports: 34, exports: 12 } },
  { label: "February", values: { reports: 45, exports: 17 } },
  { label: "March", values: { reports: 51, exports: 20 } },
];

const series: readonly ChartSeries[] = [
  { key: "reports", label: "Reports" },
  { key: "exports", label: "Exports" },
];

const sources: readonly ChartSlice[] = [
  { label: "Scheduled", value: 72 },
  { label: "Manual", value: 38 },
  { label: "API", value: 20 },
];

const theme = resolveTheme({ preset: "ocean", colorScheme: "light" });

export function Analytics() {
  const shared = { data, series, theme, highlightedIndex: 2 };
  return (
    <>
      <LineChart
        {...shared}
        label="Monthly report volume"
        description="Reports rose from 34 in January to 51 in March."
      />
      <AreaChart {...shared} label="Report volume area" />
      <BarChart {...shared} label="Reports and exports by month" />
      <PieChart label="Reports by source" data={sources} theme={theme} />
      <DonutChart
        label="Report source share"
        data={sources}
        theme={theme}
        centerLabel="130 reports"
      />
      <Sparkline
        label="Recent report trend"
        values={[34, 45, 51]}
        theme={theme}
      />
    </>
  );
}
```

Use the matching `useTheme().theme` from `@lucarix/ui` or `@lucarix/native` to keep chart colors in sync with application theme changes. A series or slice can override its color. Pass `direction="rtl"` on line, area, bar, and sparkline charts to mirror ordered categories. The native entry defaults to the device layout direction.

## Data and accessibility

- Line and area charts leave gaps for missing and non-finite values. Grouped bars omit missing and zero-height marks and draw signed values from the zero axis. Circular charts use positive finite values.
- Supply a descriptive `label` and summarize the important data with `description`. Pair each chart with a readable table or values list when users need to compare exact values or traverse them with assistive technology. [W3C guidance for complex images](https://www.w3.org/WAI/tutorials/images/complex/)
- Cartesian labels are sampled and shortened to fit the view box. The complete category labels belong in the data alternative. `formatValue` customizes axes or circular values and `showLegend` controls the visible legend.
- `highlightedIndex` describes a selection managed by the application. Rendering has no effects or platform-visible globals on the React entry, so static server rendering works in React and Next.js.
- All chart types accept `emptyLabel`. Use a bounded container width on both platforms. SVG axis text scales with the plot and the external data alternative gives users a larger-text view.

Try all six components from **Try the charts** in the React and React Native playgrounds.
