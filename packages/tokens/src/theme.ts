import {
  breakpoints,
  density,
  motion,
  radii,
  spacing,
  typography,
} from "./scales.js";
import type { EasingCurve, FontWeight } from "./scales.js";

const lightColors = /* @__PURE__ */ Object.freeze({
  background: "#FFFFFF",
  surface: "#F8FAFC",
  surfaceMuted: "#F1F5F9",
  foreground: "#0B1220",
  foregroundMuted: "#475569",
  border: "#E5EAF0",
  borderStrong: "#64748B",
  primary: "#CB2957",
  primaryHover: "#B51F49",
  primaryPressed: "#9F1B43",
  onPrimary: "#FFFFFF",
  focusRing: "#CB2957",
  success: "#166534",
  onSuccess: "#FFFFFF",
  warning: "#92400E",
  onWarning: "#FFFFFF",
  danger: "#B91C1C",
  onDanger: "#FFFFFF",
  info: "#075985",
  onInfo: "#FFFFFF",
});

export type ColorScheme = "light" | "dark";
export type ThemeColors = Readonly<Record<keyof typeof lightColors, string>>;

type Scale<Defaults, Value = number> = Readonly<Record<keyof Defaults, Value>>;

export interface Theme {
  readonly colorScheme: ColorScheme;
  readonly colors: ThemeColors;
  readonly spacing: Scale<typeof spacing>;
  readonly radii: Scale<typeof radii>;
  readonly breakpoints: Scale<typeof breakpoints>;
  readonly density: Scale<typeof density>;
  readonly typography: {
    readonly fontFamily: Scale<typeof typography.fontFamily, string | null>;
    readonly fontSize: Scale<typeof typography.fontSize>;
    readonly fontWeight: Scale<typeof typography.fontWeight, FontWeight>;
    readonly letterSpacing: Scale<typeof typography.letterSpacing>;
    readonly lineHeight: Scale<typeof typography.lineHeight>;
  };
  readonly motion: {
    readonly duration: Scale<typeof motion.duration>;
    readonly easing: Scale<typeof motion.easing, EasingCurve>;
  };
}

export type ThemeOverrides = {
  readonly colors?: Partial<ThemeColors>;
  readonly spacing?: Partial<Theme["spacing"]>;
  readonly radii?: Partial<Theme["radii"]>;
  readonly breakpoints?: Partial<Theme["breakpoints"]>;
  readonly density?: Partial<Theme["density"]>;
  readonly typography?: {
    readonly [Section in keyof Theme["typography"]]?: Partial<
      Theme["typography"][Section]
    >;
  };
  readonly motion?: {
    readonly duration?: Partial<Theme["motion"]["duration"]>;
    readonly easing?: Partial<Theme["motion"]["easing"]>;
  };
};

const darkColors = /* @__PURE__ */ Object.freeze({
  background: "#0B1220",
  surface: "#121A2B",
  surfaceMuted: "#1E2A3F",
  foreground: "#F8FAFC",
  foregroundMuted: "#CBD5E1",
  border: "#2B3A53",
  borderStrong: "#7D8CA2",
  // Lift Lucarix coral for small text on surfaceMuted. Keep the brand ring.
  primary: "#E87980",
  primaryHover: "#F08D94",
  primaryPressed: "#FFADB0",
  onPrimary: "#0B1220",
  focusRing: "#D96668",
  success: "#86EFAC",
  onSuccess: "#0B1220",
  warning: "#FCD34D",
  onWarning: "#0B1220",
  danger: "#FCA5A5",
  onDanger: "#0B1220",
  info: "#7DD3FC",
  onInfo: "#0B1220",
} satisfies ThemeColors);

const defaultScales = {
  breakpoints,
  density,
  motion,
  radii,
  spacing,
  typography,
};

export const lightTheme: Theme = /* @__PURE__ */ Object.freeze({
  colorScheme: "light",
  colors: lightColors,
  ...defaultScales,
});

export const darkTheme: Theme = /* @__PURE__ */ Object.freeze({
  colorScheme: "dark",
  colors: darkColors,
  ...defaultScales,
});

function copyEasing(curve: EasingCurve): EasingCurve {
  return Object.freeze([...curve] as const);
}

function mergeScale<T extends object>(
  base: T,
  overrides?: Partial<T>,
): Readonly<T> {
  const result = { ...base };

  if (overrides) {
    for (const key of Object.keys(overrides) as (keyof T)[]) {
      const value = overrides[key];
      if (
        value !== undefined &&
        Object.prototype.hasOwnProperty.call(base, key)
      ) {
        result[key] = value;
      }
    }
  }

  return Object.freeze(result);
}

export function createTheme(
  overrides: ThemeOverrides,
  base: Theme = lightTheme,
): Theme {
  const easing = mergeScale(base.motion.easing, overrides.motion?.easing);

  return Object.freeze({
    colorScheme: base.colorScheme,
    colors: mergeScale(base.colors, overrides.colors),
    spacing: mergeScale(base.spacing, overrides.spacing),
    radii: mergeScale(base.radii, overrides.radii),
    breakpoints: mergeScale(base.breakpoints, overrides.breakpoints),
    density: mergeScale(base.density, overrides.density),
    typography: Object.freeze({
      fontFamily: mergeScale(
        base.typography.fontFamily,
        overrides.typography?.fontFamily,
      ),
      fontSize: mergeScale(
        base.typography.fontSize,
        overrides.typography?.fontSize,
      ),
      fontWeight: mergeScale(
        base.typography.fontWeight,
        overrides.typography?.fontWeight,
      ),
      letterSpacing: mergeScale(
        base.typography.letterSpacing,
        overrides.typography?.letterSpacing,
      ),
      lineHeight: mergeScale(
        base.typography.lineHeight,
        overrides.typography?.lineHeight,
      ),
    }),
    motion: Object.freeze({
      duration: mergeScale(base.motion.duration, overrides.motion?.duration),
      easing: Object.freeze({
        standard: copyEasing(easing.standard),
        enter: copyEasing(easing.enter),
        exit: copyEasing(easing.exit),
      }),
    }),
  });
}
