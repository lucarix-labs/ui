import { useState } from "react";
import {
  AreaChart,
  BarChart,
  DonutChart,
  LineChart,
  PieChart,
  Sparkline,
} from "@lucarix/charts";
import type { ChartDatum, ChartSeries, ChartSlice } from "@lucarix/charts";
import {
  Button,
  Card,
  Heading,
  Stack,
  Switch,
  Table,
  Text,
  useTheme,
} from "@lucarix/ui";

const daily: readonly ChartDatum[] = [
  { label: "Mon", values: { reports: 10, exports: 3 } },
  { label: "Tue", values: { reports: 14, exports: 5 } },
  { label: "Wed", values: { reports: 12, exports: 4 } },
  { label: "Thu", values: { reports: 18, exports: 8 } },
  { label: "Fri", values: { reports: 21, exports: 10 } },
  { label: "Sat", values: { reports: 13, exports: 6 } },
  { label: "Sun", values: { reports: 16, exports: 7 } },
];
const weekly: readonly ChartDatum[] = [
  { label: "Week 1", values: { reports: 73, exports: 24 } },
  { label: "Week 2", values: { reports: 81, exports: 30 } },
  { label: "Week 3", values: { reports: 68, exports: 25 } },
  { label: "Week 4", values: { reports: 104, exports: 43 } },
];
const chartSeries: readonly ChartSeries[] = [
  { key: "reports", label: "Reports" },
  { key: "exports", label: "Exports" },
];
const reportsOnly = chartSeries.slice(0, 1);
const weeklyChannels: readonly ChartSlice[] = [
  { label: "Scheduled", value: 151 },
  { label: "Manual", value: 104 },
  { label: "API", value: 71 },
];
const dailyChannels: readonly ChartSlice[] = [
  { label: "Scheduled", value: 55 },
  { label: "Manual", value: 31 },
  { label: "API", value: 18 },
];

export function ChartsPlayground({ direction }: { direction: "ltr" | "rtl" }) {
  const { theme } = useTheme();
  const [range, setRange] = useState<"daily" | "weekly">("daily");
  const [showExports, setShowExports] = useState(true);
  const isDaily = range === "daily";
  const data = isDaily ? daily : weekly;
  const segments = isDaily ? dailyChannels : weeklyChannels;
  const shared = {
    theme,
    data,
    direction,
    series: showExports ? chartSeries : reportsOnly,
  };
  const chartGrid = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 18rem), 1fr))",
    gap: theme.spacing.md,
  };
  return (
    <section id="charts" aria-labelledby="charts-title">
      <Stack gap="md">
        <Heading as="h2" id="charts-title" size="lg">
          Chart playground
        </Heading>
        <Stack direction="row" align="center" gap="sm" wrap>
          <Button
            size="sm"
            variant={isDaily ? "solid" : "outline"}
            aria-pressed={isDaily}
            onClick={() => setRange("daily")}
          >
            7 days
          </Button>
          <Button
            size="sm"
            variant={isDaily ? "outline" : "solid"}
            aria-pressed={!isDaily}
            onClick={() => setRange("weekly")}
          >
            4 weeks
          </Button>
          <Stack direction="row" align="center" gap="xs">
            <Switch
              aria-label="Show exports"
              checked={showExports}
              onChange={(event) => setShowExports(event.currentTarget.checked)}
            />
            <Text size="sm">Show exports</Text>
          </Stack>
        </Stack>
        <Text size="sm" role="status">
          {isDaily ? "7 daily periods" : "4 weekly periods"}
        </Text>
        <div style={chartGrid}>
          <Card>
            <Stack gap="sm">
              <Heading as="h3" size="sm">
                Report volume
              </Heading>
              <LineChart
                {...shared}
                label="Report volume line chart"
                description="Compare report volumes across the selected periods."
              />
            </Stack>
          </Card>
          <Card>
            <Stack gap="sm">
              <Heading as="h3" size="sm">
                Report activity
              </Heading>
              <AreaChart
                {...shared}
                label="Report activity area chart"
                description="Shows the relative size of each series across the selected periods."
              />
            </Stack>
          </Card>
          <Card>
            <Stack gap="sm">
              <Heading as="h3" size="sm">
                Period comparison
              </Heading>
              <BarChart {...shared} label="Period comparison bar chart" />
            </Stack>
          </Card>
          <Card>
            <Stack gap="sm">
              <Heading as="h3" size="sm">
                Report sources
              </Heading>
              <PieChart
                theme={theme}
                data={segments}
                label="Report sources pie chart"
              />
            </Stack>
          </Card>
          <Card>
            <Stack gap="sm">
              <Heading as="h3" size="sm">
                Reports by source
              </Heading>
              <DonutChart
                theme={theme}
                data={segments}
                label="Reports by source donut chart"
              />
            </Stack>
          </Card>
          <Card>
            <Stack gap="sm">
              <Heading as="h3" size="sm">
                Report trend
              </Heading>
              <Sparkline
                theme={theme}
                values={data.map(({ values }) => values.reports ?? null)}
                direction={direction}
                label="Report trend sparkline"
              />
            </Stack>
          </Card>
        </div>
        <details>
          <summary>View chart data</summary>
          <Table scrollLabel="Report activity values">
            <caption>Report activity data</caption>
            <thead>
              <tr>
                <th scope="col">Period</th>
                <th scope="col">Reports</th>
                {showExports && <th scope="col">Exports</th>}
              </tr>
            </thead>
            <tbody>
              {data.map(({ label, values }) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{values.reports}</td>
                  {showExports && <td>{values.exports}</td>}
                </tr>
              ))}
            </tbody>
          </Table>
        </details>
      </Stack>
    </section>
  );
}
