import { createTheme, darkTheme, lightTheme } from "./theme.js";
import type { ColorScheme, Theme, ThemeColors } from "./theme.js";

type Accent = Pick<ThemeColors, "primary" | "primaryHover" | "primaryPressed">;

function createPreset(
  light: Accent,
  dark: Accent,
): Readonly<Record<ColorScheme, Theme>> {
  return Object.freeze({
    light: createTheme(
      { colors: { ...light, focusRing: light.primary } },
      lightTheme,
    ),
    dark: createTheme(
      { colors: { ...dark, focusRing: dark.primary } },
      darkTheme,
    ),
  });
}

export const themePresets = /* @__PURE__ */ Object.freeze({
  lucarix: /* @__PURE__ */ Object.freeze({
    light: lightTheme,
    dark: darkTheme,
  }),
  minimal: /* @__PURE__ */ createPreset(
    { primary: "#334155", primaryHover: "#1E293B", primaryPressed: "#0F172A" },
    { primary: "#CBD5E1", primaryHover: "#E2E8F0", primaryPressed: "#F1F5F9" },
  ),
  gold: /* @__PURE__ */ createPreset(
    { primary: "#855B08", primaryHover: "#714905", primaryPressed: "#593800" },
    { primary: "#F4C95D", primaryHover: "#FFDA80", primaryPressed: "#FFE6A3" },
  ),
  midnight: /* @__PURE__ */ createPreset(
    { primary: "#4338CA", primaryHover: "#3730A3", primaryPressed: "#312E81" },
    { primary: "#A5B4FC", primaryHover: "#C7D2FE", primaryPressed: "#E0E7FF" },
  ),
  ocean: /* @__PURE__ */ createPreset(
    { primary: "#075985", primaryHover: "#0C4A6E", primaryPressed: "#0B3955" },
    { primary: "#7DD3FC", primaryHover: "#BAE6FD", primaryPressed: "#E0F2FE" },
  ),
  emerald: /* @__PURE__ */ createPreset(
    { primary: "#047857", primaryHover: "#065F46", primaryPressed: "#064E3B" },
    { primary: "#6EE7B7", primaryHover: "#A7F3D0", primaryPressed: "#D1FAE5" },
  ),
  sunset: /* @__PURE__ */ createPreset(
    { primary: "#9A3412", primaryHover: "#7C2D12", primaryPressed: "#65220D" },
    { primary: "#FDBA74", primaryHover: "#FED7AA", primaryPressed: "#FFEDD5" },
  ),
});

export type ThemePreset = keyof typeof themePresets;
