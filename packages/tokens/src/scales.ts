export type EasingCurve = readonly [number, number, number, number];

export type FontWeight = 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900;

export const spacing = /* @__PURE__ */ Object.freeze({
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  "2xl": 32,
  "3xl": 48,
  "4xl": 64,
});

export const radii = /* @__PURE__ */ Object.freeze({
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 24,
});

export const breakpoints = /* @__PURE__ */ Object.freeze({
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
});

const fontFamily = /* @__PURE__ */ Object.freeze({
  body: null,
  heading: null,
  mono: null,
});

const fontSize = /* @__PURE__ */ Object.freeze({
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  "2xl": 24,
  "3xl": 30,
  "4xl": 36,
});

const lineHeight = /* @__PURE__ */ Object.freeze({
  xs: 16,
  sm: 20,
  md: 24,
  lg: 26,
  xl: 28,
  "2xl": 32,
  "3xl": 38,
  "4xl": 44,
});

const fontWeight = /* @__PURE__ */ Object.freeze({
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
} satisfies Record<string, FontWeight>);

const letterSpacing = /* @__PURE__ */ Object.freeze({
  tight: -0.25,
  normal: 0,
  wide: 0.3,
});

export const typography = /* @__PURE__ */ Object.freeze({
  fontFamily,
  fontSize,
  fontWeight,
  letterSpacing,
  lineHeight,
});

const duration = /* @__PURE__ */ Object.freeze({
  instant: 0,
  fast: 120,
  normal: 200,
  slow: 320,
});

const easing = /* @__PURE__ */ Object.freeze({
  standard: /* @__PURE__ */ Object.freeze([0.2, 0, 0, 1] as const),
  enter: /* @__PURE__ */ Object.freeze([0, 0, 0.2, 1] as const),
  exit: /* @__PURE__ */ Object.freeze([0.4, 0, 1, 1] as const),
});

export const motion = /* @__PURE__ */ Object.freeze({ duration, easing });

export const density = /* @__PURE__ */ Object.freeze({
  compact: 0.875,
  comfortable: 1,
  spacious: 1.125,
});
