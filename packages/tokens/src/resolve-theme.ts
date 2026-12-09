import { themePresets } from "./presets.js";
import type { ThemePreset } from "./presets.js";
import { createTheme } from "./theme.js";
import type { ColorScheme, Theme, ThemeOverrides } from "./theme.js";

export type ThemeMode = ColorScheme | "system";
export type ThemeDensity = keyof Theme["density"];
export type ThemeOverridesByScheme = Readonly<
  Partial<Record<ColorScheme, ThemeOverrides>>
>;

export interface ResolveThemeOptions {
  colorScheme: ColorScheme;
  preset?: ThemePreset;
  overrides?: ThemeOverrides | undefined;
  reducedMotion?: boolean;
}

const reducedDurations = {
  instant: 0,
  fast: 0,
  normal: 0,
  slow: 0,
} satisfies Theme["motion"]["duration"];

export function resolveTheme({
  colorScheme,
  preset = "lucarix",
  overrides,
  reducedMotion = false,
}: ResolveThemeOptions): Theme {
  const base = themePresets[preset][colorScheme];

  if (reducedMotion) {
    return createTheme(
      {
        ...overrides,
        motion: { ...overrides?.motion, duration: reducedDurations },
      },
      base,
    );
  }

  return overrides ? createTheme(overrides, base) : base;
}
