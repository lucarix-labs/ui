export { themePresets } from "./presets.js";
export type { ThemePreset } from "./presets.js";

export { resolveTheme } from "./resolve-theme.js";
export type {
  ResolveThemeOptions,
  ThemeDensity,
  ThemeMode,
  ThemeOverridesByScheme,
} from "./resolve-theme.js";

export {
  breakpoints,
  density,
  motion,
  radii,
  spacing,
  typography,
} from "./scales.js";
export type { EasingCurve, FontWeight } from "./scales.js";

export { createTheme, darkTheme, lightTheme } from "./theme.js";
export type {
  ColorScheme,
  Theme,
  ThemeColors,
  ThemeOverrides,
} from "./theme.js";
