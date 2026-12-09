import {
  AreaChart,
  BarChart,
  DonutChart,
  LineChart,
  PieChart,
  Sparkline,
} from "@lucarix/charts/native";
import type {
  ChartDatum,
  ChartSeries,
  ChartSlice,
} from "@lucarix/charts/native";
import {
  AppBar,
  Button,
  Card,
  Container,
  Heading,
  ListItem,
  SafeArea,
  Stack,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  useTheme,
} from "@lucarix/native";
import { useEffect, useState } from "react";
import { BackHandler, ScrollView, StatusBar, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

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
const series: readonly ChartSeries[] = [
  { key: "reports", label: "Reports" },
  { key: "exports", label: "Exports" },
];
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
const styles = StyleSheet.create({ screen: { flex: 1 } });

export function ChartsPlayground({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const { theme, colorScheme, setMode } = useTheme();
  const [range, setRange] = useState<"daily" | "weekly">("daily");
  const [rtl, setRtl] = useState(false);
  const [showValues, setShowValues] = useState(false);

  useEffect(() => {
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      onBack();
      return true;
    });
    return () => back.remove();
  }, [onBack]);

  const isDaily = range === "daily";
  const data = isDaily ? daily : weekly;
  const direction = rtl ? "rtl" : "ltr";
  const shared = { data, series, theme, direction } as const;
  const segments = isDaily ? dailyChannels : weeklyChannels;
  const nextTheme = colorScheme === "light" ? "dark" : "light";

  return (
    <SafeArea
      insets={insets}
      direction={direction}
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
    >
      <StatusBar
        barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
      />
      <AppBar
        title="Chart playground"
        leading={
          <Button size="sm" variant="ghost" onPress={onBack}>
            Back
          </Button>
        }
        trailing={
          <Button
            size="sm"
            variant="outline"
            onPress={() => setMode(nextTheme)}
          >
            {nextTheme === "dark" ? "Dark theme" : "Light theme"}
          </Button>
        }
      />
      <ScrollView contentContainerStyle={{ paddingVertical: theme.spacing.md }}>
        <Container size="sm">
          <Stack gap="md">
            <Stack direction="row" gap="sm" wrap>
              <Button
                size="sm"
                variant={isDaily ? "solid" : "outline"}
                accessibilityState={{ selected: isDaily }}
                onPress={() => setRange("daily")}
              >
                7 days
              </Button>
              <Button
                size="sm"
                variant={isDaily ? "outline" : "solid"}
                accessibilityState={{ selected: !isDaily }}
                onPress={() => setRange("weekly")}
              >
                4 weeks
              </Button>
              <Button
                size="sm"
                variant="outline"
                onPress={() => setRtl((current) => !current)}
              >
                {rtl ? "Use LTR charts" : "Use RTL charts"}
              </Button>
            </Stack>
            <Text size="sm" accessibilityLiveRegion="polite">
              {isDaily ? "7 daily periods" : "4 weekly periods"}
            </Text>
            <Tabs defaultValue="trends">
              <TabsList accessibilityLabel="Chart groups">
                <TabsTrigger value="trends">Trends</TabsTrigger>
                <TabsTrigger value="breakdown">Breakdown</TabsTrigger>
              </TabsList>
              <TabsContent value="trends">
                <Stack>
                  <Card>
                    <Stack gap="sm">
                      <Heading size="sm">Report volume</Heading>
                      <LineChart {...shared} label="Report volume line chart" />
                    </Stack>
                  </Card>
                  <Card>
                    <Stack gap="sm">
                      <Heading size="sm">Report activity</Heading>
                      <AreaChart
                        {...shared}
                        label="Report activity area chart"
                      />
                    </Stack>
                  </Card>
                  <Card>
                    <Stack gap="sm">
                      <Heading size="sm">Report trend</Heading>
                      <Sparkline
                        theme={theme}
                        direction={direction}
                        values={data.map(
                          ({ values }) => values.reports ?? null,
                        )}
                        label="Report trend sparkline"
                      />
                    </Stack>
                  </Card>
                </Stack>
              </TabsContent>
              <TabsContent value="breakdown">
                <Stack>
                  <Card>
                    <Stack gap="sm">
                      <Heading size="sm">Period comparison</Heading>
                      <BarChart
                        {...shared}
                        label="Period comparison bar chart"
                      />
                    </Stack>
                  </Card>
                  <Card>
                    <Stack gap="sm">
                      <Heading size="sm">Report sources</Heading>
                      <PieChart
                        theme={theme}
                        data={segments}
                        label="Report sources pie chart"
                      />
                    </Stack>
                  </Card>
                  <Card>
                    <Stack gap="sm">
                      <Heading size="sm">Reports by source</Heading>
                      <DonutChart
                        theme={theme}
                        data={segments}
                        label="Reports by source donut chart"
                      />
                    </Stack>
                  </Card>
                </Stack>
              </TabsContent>
            </Tabs>
            <Button
              variant="outline"
              accessibilityState={{ expanded: showValues }}
              onPress={() => setShowValues((current) => !current)}
            >
              {showValues ? "Hide chart data" : "Show chart data"}
            </Button>
            {showValues && (
              <Stack gap="xs">
                <Heading size="sm">Report activity data</Heading>
                {data.map(({ label, values }) => (
                  <ListItem
                    key={label}
                    title={label}
                    description={`${values.reports} reports · ${values.exports} exports`}
                  />
                ))}
              </Stack>
            )}
          </Stack>
        </Container>
      </ScrollView>
    </SafeArea>
  );
}
