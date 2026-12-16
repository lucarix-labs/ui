import { MotionExample, MultiSelectExample } from "./ReferenceExamples";
import { useEffect, useState } from "react";
import {
  BackHandler,
  ScrollView,
  StatusBar,
  View,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as UI from "@lucarix/native";
import * as Icons from "@lucarix/icons/native";
import { ProjectForm } from "./StudioForm";
const icons = (Object.keys(Icons) as (keyof typeof Icons)[])
  .filter((key) => typeof Icons[key] === "function")
  .sort();
const presets: UI.ThemePreset[] = [
  "lucarix",
  "gold",
  "ocean",
  "emerald",
  "midnight",
  "sunset",
  "minimal",
];
type Action = { onBack: () => void };
export function StudioPlayground({ onBack }: Action) {
  const [preset, setPreset] = useState<UI.ThemePreset>("lucarix");
  const [radius, setRadius] = useState(10);
  const [compact, setCompact] = useState(false);
  const { colorScheme } = UI.useTheme();
  const [dark, setDark] = useState(colorScheme === "dark");
  const overrides = { radii: { md: radius } };
  useEffect(() => {
    const handler = BackHandler.addEventListener("hardwareBackPress", () => {
      onBack();
      return true;
    });
    return () => handler.remove();
  }, [onBack]);
  return (
    <UI.ThemeProvider
      preset={preset}
      density={compact ? "compact" : "comfortable"}
      mode={dark ? "dark" : "light"}
      overrides={{ light: overrides, dark: overrides }}
    >
      <StudioScreen
        onBack={onBack}
        settings={
          <UI.Stack>
            <UI.Select
              label="Color preset"
              value={preset}
              labelPlacement="inside"
              onValueChange={(next) => {
                const found = presets.find((p) => p === next);
                if (found) setPreset(found);
              }}
              options={presets.map((value) => ({ value, label: value }))}
            />
            <UI.Slider
              label={"Corner radius · " + radius}
              min={0}
              max={22}
              step={1}
              value={radius}
              onValueChange={setRadius}
            />
            <UI.Switch
              label="Compact controls"
              value={compact}
              onValueChange={setCompact}
            />
            <UI.Switch
              label="Dark preview"
              value={dark}
              onValueChange={setDark}
            />
          </UI.Stack>
        }
      />
    </UI.ThemeProvider>
  );
}
function StudioScreen({
  onBack,
  settings,
}: Action & { settings: React.ReactNode }) {
  const { theme, colorScheme } = UI.useTheme();
  const [panel, setPanel] = useState("Form");
  const [inside, setInside] = useState(true);
  const placement = inside ? "inside" : "outside";
  const [search, setSearch] = useState(true);
  const [usd, setUsd] = useState(false);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <StatusBar
        barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, paddingBottom: 52 }}
      >
        <UI.Stack>
          <UI.Stack direction="row" align="center" wrap>
            <UI.IconButton
              label="Leave studio"
              variant="ghost"
              onPress={onBack}
              icon={<Icons.ArrowLeft color={theme.colors.foreground} />}
            />
            <UI.Heading size="2xl">Component Studio</UI.Heading>
          </UI.Stack>
          <UI.Stack direction="row" wrap gap="xs">
            {["Form", "Fields", "Theme", "Icons"].map((name) => (
              <UI.Button
                accessibilityState={{ selected: panel === name }}
                key={name}
                size="sm"
                variant={panel === name ? "solid" : "outline"}
                onPress={() => setPanel(name)}
              >
                {name}
              </UI.Button>
            ))}
          </UI.Stack>
          <View style={{ display: panel === "Icons" ? "flex" : "none" }}>
            {panel === "Icons" && <IconBrowser />}
          </View>
          <View style={{ display: panel === "Theme" ? "flex" : "none" }}>
            {settings}
          </View>
          <View
            style={{
              display: panel === "Form" || panel === "Theme" ? "flex" : "none",
            }}
          >
            <UI.Card>
              <ProjectForm
                placement={placement}
                searchable={search}
                currency={usd ? "USD" : "INR"}
              />
            </UI.Card>
          </View>
          <View style={{ display: panel === "Fields" ? "flex" : "none" }}>
            <UI.Stack>
              <UI.OtpInput
                label="Verification code"
                labelPlacement={placement}
                length={6}
                placeholder="000000"
                required
              />
              <UI.PasswordInput
                label="Demo password"
                labelPlacement={placement}
                minLength={8}
                helperText="Use 8 or more sample characters."
              />
              <UI.PhoneInput
                label="Phone"
                labelPlacement={placement}
                country="IN"
                placeholder="+91 98765 43210"
              />
              <UI.CurrencyInput
                label="Amount"
                labelPlacement={placement}
                defaultValue="12500"
                currency={usd ? "USD" : "INR"}
                locale={usd ? "en-US" : "en-IN"}
              />
              <UI.DateRangePicker label="Project dates" clearable />
              <UI.PercentageInput
                label="Discount"
                labelPlacement={placement}
                defaultValue="12.5"
                fractionDigits={1}
              />
              <MultiSelectExample />
              <MotionExample />
            </UI.Stack>
          </View>
          {(panel === "Form" || panel === "Fields") && (
            <UI.Stack gap="sm">
              <UI.Heading size="lg">Properties</UI.Heading>
              <UI.Switch
                label="Inside labels"
                value={inside}
                onValueChange={setInside}
              />
              <UI.Switch
                label="Use US dollars"
                value={usd}
                onValueChange={setUsd}
              />
              {panel === "Form" && (
                <UI.Switch
                  label="Search teams"
                  value={search}
                  onValueChange={setSearch}
                />
              )}
            </UI.Stack>
          )}
        </UI.Stack>
      </ScrollView>
    </SafeAreaView>
  );
}
function IconBrowser() {
  const { theme } = UI.useTheme();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<keyof typeof Icons>("Layers");
  const [size, setSize] = useState(40);
  const [stroke, setStroke] = useState(1.75);
  const [accent, setAccent] = useState(true);
  const matches = icons.filter((name) =>
    name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const Icon = Icons[selected];
  return (
    <UI.Stack>
      <UI.Input
        label="Search icons"
        placeholder="Try calendar"
        value={query}
        onValueChange={setQuery}
      />
      <UI.Stack direction="row" align="center" wrap>
        <Icon
          size={size}
          strokeWidth={stroke}
          color={accent ? theme.colors.primary : theme.colors.foreground}
        />
        <UI.Heading>{selected}</UI.Heading>
      </UI.Stack>
      <UI.Slider
        label={"Icon size · " + size}
        min={16}
        max={72}
        step={2}
        value={size}
        onValueChange={setSize}
      />
      <UI.Slider
        label={"Stroke · " + stroke}
        min={1}
        max={3}
        step={0.25}
        value={stroke}
        onValueChange={setStroke}
      />
      <UI.Switch
        label="Accent color"
        value={accent}
        onValueChange={setAccent}
      />
      <UI.Text tone="muted">{matches.length + " icons"}</UI.Text>
      <UI.Stack direction="row" wrap gap="xs">
        {matches.map((name) => {
          const Glyph = Icons[name];
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={"Choose " + name}
              accessibilityState={{ selected: name === selected }}
              key={name}
              onPress={() => setSelected(name)}
              style={{
                borderRadius: theme.radii.md,
                backgroundColor: theme.colors.surfaceMuted,
                padding: 14,
              }}
            >
              <Glyph
                size={26}
                strokeWidth={stroke}
                color={
                  name === selected
                    ? theme.colors.primary
                    : theme.colors.foreground
                }
              />
            </Pressable>
          );
        })}
      </UI.Stack>
    </UI.Stack>
  );
}
