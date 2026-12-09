import type { Theme, ThemeDensity } from "@lucarix/tokens";
import type { CSSProperties } from "react";

type ThemeStyle = CSSProperties &
  Record<`--lucarix-${string}`, string | number>;

const systemSans = "system-ui, sans-serif";
const systemMono = "ui-monospace, monospace";

function addVariables(
  style: ThemeStyle,
  group: string,
  values: Readonly<Record<string, number | string>>,
  unit = "",
) {
  for (const [name, value] of Object.entries(values)) {
    const suffix = name.replace(
      /[A-Z]/g,
      (letter) => `-${letter.toLowerCase()}`,
    );
    style[`--lucarix-${group}-${suffix}`] = `${value}${unit}`;
  }
}

export function themeStyle(theme: Theme, density: ThemeDensity): ThemeStyle {
  const style: ThemeStyle = {
    colorScheme: theme.colorScheme,
    "--lucarix-density": theme.density[density],
  };
  const { fontFamily, fontSize, fontWeight, letterSpacing, lineHeight } =
    theme.typography;
  const { duration, easing } = theme.motion;

  addVariables(style, "color", theme.colors);
  addVariables(style, "spacing", theme.spacing, "px");
  addVariables(style, "radius", theme.radii, "px");
  addVariables(style, "breakpoint", theme.breakpoints, "px");
  addVariables(style, "font-family", {
    body: fontFamily.body ?? systemSans,
    heading: fontFamily.heading ?? systemSans,
    mono: fontFamily.mono ?? systemMono,
  });
  addVariables(style, "font-size", fontSize, "px");
  addVariables(style, "font-weight", fontWeight);
  addVariables(style, "line-height", lineHeight, "px");
  addVariables(style, "letter-spacing", letterSpacing, "px");
  addVariables(style, "duration", duration, "ms");
  addVariables(style, "easing", {
    standard: `cubic-bezier(${easing.standard.join(", ")})`,
    enter: `cubic-bezier(${easing.enter.join(", ")})`,
    exit: `cubic-bezier(${easing.exit.join(", ")})`,
  });

  return style;
}
