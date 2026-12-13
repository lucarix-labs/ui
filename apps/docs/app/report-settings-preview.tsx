"use client";

import { AreaChart } from "@lucarix/charts";
import { Bell, Check } from "@lucarix/icons";
import { themePresets } from "@lucarix/tokens";
import {
  Badge,
  Button,
  Card,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
  Select,
  Switch,
  ThemeProvider,
  Toast,
  ToastClose,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  useTheme,
} from "@lucarix/ui";
import type { ThemePreset } from "@lucarix/ui";
import { useState } from "react";
import styles from "./home.module.css";

const periods = {
  week: {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    amounts: [1480, 2820, 2130, 4010, 3560, 4970, 6000],
    previous: 21990,
  },
  month: {
    labels: ["W1", "W2", "W3", "W4"],
    amounts: [16400, 22800, 19760, 24970],
    previous: 74600,
  },
};
const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const presets: ThemePreset[] = [
  "lucarix",
  "midnight",
  "ocean",
  "emerald",
  "gold",
  "sunset",
  "minimal",
];

function Revenue({ rtl }: { rtl: boolean }) {
  const { theme } = useTheme();
  const [period, setPeriod] = useState<keyof typeof periods>("week");
  const { labels, amounts, previous } = periods[period];
  const total = amounts.reduce((sum, value) => sum + value, 0);
  const data = amounts.map((amount, i) => ({
    label: labels[i]!,
    values: { amount },
  }));
  return (
    <Card className={styles.revenue}>
      <div className={styles.row}>
        <span>Revenue</span>
        <Select
          size="sm"
          aria-label="Revenue period"
          value={period}
          onChange={(e) =>
            setPeriod(e.target.value === "week" ? "week" : "month")
          }
        >
          <option value="week">Last 7 days</option>
          <option value="month">Last 4 weeks</option>
        </Select>
      </div>
      <div className={styles.total} aria-live="polite">
        <strong dir="ltr">{currency.format(total)}</strong>
        <Badge tone="success" title="Change from previous period" dir="ltr">
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
          >
            <path d="m2 12 5-5 3 3 4-6M9 4h5v5" />
          </svg>
          +{((total / previous - 1) * 100).toFixed(1)}%
        </Badge>
      </div>
      <div key={period} className={styles.plot}>
        <AreaChart
          theme={theme}
          data={data}
          series={[{ key: "amount", label: "Revenue" }]}
          showLegend={false}
          direction={rtl ? "rtl" : "ltr"}
          label="Sample revenue"
          description={data
            .map((d) => d.label + " " + currency.format(d.values.amount))
            .join(", ")}
          formatValue={(value) =>
            value ? "$" + Number((value / 1000).toFixed(1)) + "k" : "$0"
          }
        />
      </div>
    </Card>
  );
}

function Delivery() {
  const [panel, setPanel] = useState<"closed" | "editing" | "saved">("closed");
  const [recipient, setRecipient] = useState("reports@example.test");
  const [weekly, setWeekly] = useState(true);
  const [summary, setSummary] = useState(false);
  return (
    <ToastProvider>
      <Card
        className={styles.delivery}
        role="region"
        aria-labelledby="report-preview-title"
      >
        <h2 id="report-preview-title">
          <Bell size={18} />
          Report settings
        </h2>
        <Label className={styles.row}>
          Weekly email
          <Switch
            checked={weekly}
            onChange={(e) => setWeekly(e.target.checked)}
            size="sm"
          />
        </Label>
        <Label className={styles.row}>
          Include a summary
          <Switch
            checked={summary}
            onChange={(e) => setSummary(e.target.checked)}
            size="sm"
          />
        </Label>
        <Dialog
          open={panel === "editing"}
          onOpenChange={(open) => setPanel(open ? "editing" : "closed")}
        >
          <DialogTrigger asChild>
            <Button size="sm">Review settings</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle>Report delivery</DialogTitle>
            <DialogDescription>
              This preview stays in your browser. No email will be sent.
            </DialogDescription>
            <form
              className={styles.form}
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                setRecipient(String(data.get("recipient")));
                setWeekly(data.get("frequency") === "weekly");
                setPanel("saved");
              }}
            >
              <Input
                id="recipient"
                label="Report recipient"
                labelPlacement="inside"
                name="recipient"
                reserveErrorSpace
                messages={{ email: "Use name@company.com." }}
                required
                type="email"
                autoComplete="off"
                defaultValue={recipient}
              />
              <Select
                id="frequency"
                label="Delivery frequency"
                labelPlacement="inside"
                name="frequency"
                defaultValue={weekly ? "weekly" : "monthly"}
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </Select>
              <p>{summary ? "Includes a summary." : "Full report only."}</p>
              <div className={styles.actions}>
                <Button type="submit">Save preview</Button>
                <DialogClose asChild>
                  <Button variant="ghost" tone="neutral">
                    Cancel
                  </Button>
                </DialogClose>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </Card>
      <Toast
        open={panel === "saved"}
        onOpenChange={(open) => {
          if (!open)
            setPanel((current) => (current === "saved" ? "closed" : current));
        }}
        tone="success"
      >
        <ToastTitle>Preview saved.</ToastTitle>
        <ToastClose>Dismiss</ToastClose>
      </Toast>
      <ToastViewport />
    </ToastProvider>
  );
}

export function ReportSettingsPreview() {
  const [preset, setPreset] = useState<ThemePreset>("lucarix");
  const [rtl, setRtl] = useState(false);
  const { colorScheme, theme } = useTheme();
  const scheme = {
    colors: {
      surface: theme.colors.surface,
      foreground: theme.colors.foreground,
      border: theme.colors.border,
    },
    typography: theme.typography,
  };
  return (
    <ThemeProvider
      mode={colorScheme}
      preset={preset}
      overrides={{ light: scheme, dark: scheme }}
      dir={rtl ? "rtl" : "ltr"}
      className={styles.canvas!}
    >
      <Revenue rtl={rtl} />
      <Delivery />
      <Card className={styles.palette}>
        <div className={styles.row}>
          <strong>Theme</strong>
          <button
            type="button"
            aria-label="RTL (right-to-left preview)"
            aria-pressed={rtl}
            onClick={() => setRtl(!rtl)}
          >
            RTL
          </button>
        </div>
        <div
          className={styles.swatches}
          role="group"
          aria-label="Theme presets"
        >
          {presets.map((name) => (
            <button
              type="button"
              key={name}
              title={name}
              aria-pressed={name === preset}
              aria-label={"Use " + name + " theme"}
              onClick={() => setPreset(name)}
            >
              <span
                style={{
                  background:
                    name === "gold"
                      ? "#F4C95D"
                      : themePresets[name][colorScheme].colors.primary,
                  color:
                    name === "gold"
                      ? "#302105"
                      : themePresets[name][colorScheme].colors.onPrimary,
                }}
              >
                {name === preset && <Check size={15} strokeWidth={3} />}
              </span>
            </button>
          ))}
        </div>
      </Card>
    </ThemeProvider>
  );
}
