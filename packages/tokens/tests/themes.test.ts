import { describe, expect, it } from "vitest";
import {
  breakpoints,
  createTheme,
  darkTheme,
  density,
  lightTheme,
  motion,
  radii,
  resolveTheme,
  spacing,
  themePresets,
  typography,
} from "../src/index.js";
import type { EasingCurve, ThemeColors, ThemeOverrides } from "../src/index.js";

function relativeLuminance(hex: string): number {
  return [0.2126, 0.7152, 0.0722].reduce((luminance, weight, index) => {
    const start = index * 2 + 1;
    const srgb = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    const linear =
      srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
    return luminance + weight * linear;
  }, 0);
}

function contrastRatio(first: string, second: string): number {
  const firstLuminance = relativeLuminance(first);
  const secondLuminance = relativeLuminance(second);
  return (
    (Math.max(firstLuminance, secondLuminance) + 0.05) /
    (Math.min(firstLuminance, secondLuminance) + 0.05)
  );
}

const surfaces = ["background", "surface", "surfaceMuted"] as const;
const textPairs = [
  ["onPrimary", "primary"],
  ["onPrimary", "primaryHover"],
  ["onPrimary", "primaryPressed"],
  ["onSuccess", "success"],
  ["onWarning", "warning"],
  ["onDanger", "danger"],
  ["onInfo", "info"],
] as const satisfies ReadonlyArray<
  readonly [keyof ThemeColors, keyof ThemeColors]
>;

describe("shared scales", () => {
  it("exposes portable defaults in both color schemes", () => {
    expect(lightTheme).toMatchObject({
      breakpoints,
      density,
      motion,
      radii,
      spacing,
      typography,
    });
    expect(darkTheme).toMatchObject({
      breakpoints,
      density,
      motion,
      radii,
      spacing,
      typography,
    });
    expect(typography.fontFamily).toEqual({
      body: null,
      heading: null,
      mono: null,
    });
    expect(density.compact).toBeLessThan(density.comfortable);
    expect(density.comfortable).toBeLessThan(density.spacious);
    expect(motion.duration.instant).toBe(0);
  });
});

describe.each(Object.entries(themePresets))("%s", (_name, preset) => {
  it.each(["light", "dark"] as const)(
    "provides a complete %s theme",
    (scheme) => {
      const theme = preset[scheme];

      expect(theme.colorScheme).toBe(scheme);
      expect(Object.keys(theme.colors).sort()).toEqual(
        Object.keys(lightTheme.colors).sort(),
      );
      expect(theme.colors.primaryHover).not.toBe(theme.colors.primary);
      expect(theme.colors.primaryPressed).not.toBe(theme.colors.primaryHover);
      for (const color of Object.values(theme.colors)) {
        expect(color).toMatch(/^#[0-9a-f]{6}$/i);
      }
    },
  );

  it.each(["light", "dark"] as const)(
    "meets contrast targets in %s mode",
    (scheme) => {
      const { colors } = preset[scheme];

      for (const surface of surfaces) {
        for (const text of [
          "foreground",
          "foregroundMuted",
          "primary",
        ] as const) {
          expect(
            contrastRatio(colors[text], colors[surface]),
            `${text} on ${surface}`,
          ).toBeGreaterThanOrEqual(4.5);
        }
        for (const indicator of ["focusRing", "borderStrong"] as const) {
          expect(
            contrastRatio(colors[indicator], colors[surface]),
            `${indicator} on ${surface}`,
          ).toBeGreaterThanOrEqual(3);
        }
      }

      for (const [text, fill] of textPairs) {
        expect(
          contrastRatio(colors[text], colors[fill]),
          `${text} on ${fill}`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    },
  );
});

describe("createTheme", () => {
  it("merges named scales and leaves the base tokens intact", () => {
    const base = themePresets.ocean.dark;
    const custom = createTheme(
      {
        colors: { primary: "#A5B4FC" },
        spacing: { md: 14 },
        radii: { sm: 6 },
        breakpoints: { lg: 1100 },
        density: { compact: 0.9 },
        typography: {
          fontFamily: { body: "Inter" },
          fontSize: { md: 18 },
          fontWeight: { bold: 800 },
          letterSpacing: { normal: 0.15 },
          lineHeight: { md: 27 },
        },
        motion: {
          duration: { normal: 250 },
          easing: { enter: [0.1, 0, 0.3, 1] },
        },
      },
      base,
    );

    expect(custom.colorScheme).toBe("dark");
    expect(custom.colors).toEqual({ ...base.colors, primary: "#A5B4FC" });
    expect(custom.spacing).toEqual({ ...base.spacing, md: 14 });
    expect(custom.radii).toEqual({ ...base.radii, sm: 6 });
    expect(custom.breakpoints).toEqual({ ...base.breakpoints, lg: 1100 });
    expect(custom.density).toEqual({ ...base.density, compact: 0.9 });
    expect(custom.typography).toEqual({
      fontFamily: { ...base.typography.fontFamily, body: "Inter" },
      fontSize: { ...base.typography.fontSize, md: 18 },
      fontWeight: { ...base.typography.fontWeight, bold: 800 },
      letterSpacing: { ...base.typography.letterSpacing, normal: 0.15 },
      lineHeight: { ...base.typography.lineHeight, md: 27 },
    });
    expect(custom.motion).toEqual({
      duration: { ...base.motion.duration, normal: 250 },
      easing: { ...base.motion.easing, enter: [0.1, 0, 0.3, 1] },
    });
    expect(base.colors.primary).toBe("#7DD3FC");
    expect(base.typography.fontFamily.body).toBeNull();
  });

  it("defaults to the Lucarix light theme", () => {
    expect(createTheme({})).toEqual(lightTheme);
    expect(
      createTheme({ colors: { foreground: "#111111" } }).colors.surface,
    ).toBe(lightTheme.colors.surface);
  });

  it("keeps known defaults for undefined and extra JavaScript overrides", () => {
    const overrides = {
      colors: { primary: undefined, experimental: "#000000" },
      motion: { easing: { standard: undefined } },
    } as unknown as ThemeOverrides;

    expect(createTheme(overrides)).toEqual(lightTheme);
  });

  it("copies caller-owned easing tuples and freezes the resulting tokens", () => {
    const curve: [number, number, number, number] = [0.1, 0, 0.2, 1];
    const expected: EasingCurve = [0.1, 0, 0.2, 1];
    const custom = createTheme({ motion: { easing: { standard: curve } } });
    curve[0] = 0.4;

    expect(custom.motion.easing.standard).toEqual(expected);
    expect(Object.isFrozen(custom.motion.easing.standard)).toBe(true);
    expect(Object.isFrozen(custom.typography.fontFamily)).toBe(true);
    expect(Reflect.set(custom.colors, "primary", "#000000")).toBe(false);
    expect(Reflect.set(lightTheme.colors, "primary", "#000000")).toBe(false);
  });
});

describe("resolveTheme", () => {
  it("returns the selected preset when no changes are needed", () => {
    expect(resolveTheme({ colorScheme: "light" })).toBe(lightTheme);
    expect(resolveTheme({ colorScheme: "dark", preset: "ocean" })).toBe(
      themePresets.ocean.dark,
    );
  });

  it("applies overrides for ordinary and reduced-motion themes", () => {
    const ordinary = resolveTheme({
      colorScheme: "dark",
      overrides: { motion: { duration: { normal: 250 } } },
    });
    const reduced = resolveTheme({
      colorScheme: "dark",
      reducedMotion: true,
      overrides: {
        colors: { primary: "#A5B4FC" },
        motion: {
          duration: { normal: 250 },
          easing: { enter: [0.1, 0, 0.2, 1] },
        },
      },
    });

    expect(ordinary.motion.duration.normal).toBe(250);
    expect(reduced.colors.primary).toBe("#A5B4FC");
    expect(reduced.motion.duration).toEqual({
      instant: 0,
      fast: 0,
      normal: 0,
      slow: 0,
    });
    expect(reduced.motion.easing.enter).toEqual([0.1, 0, 0.2, 1]);
    expect(
      resolveTheme({ colorScheme: "light", reducedMotion: true }).motion
        .duration.normal,
    ).toBe(0);
  });
});
