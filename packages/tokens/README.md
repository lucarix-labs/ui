# @lucarix/tokens

Shared design tokens and themes for Lucarix UI. The package exports plain data and a typed theme factory for web and native consumers.

## Use the tokens

```ts
import { createTheme, spacing, themePresets } from "@lucarix/tokens";

const ocean = themePresets.ocean.dark;
const denseOcean = createTheme(
  { spacing: { md: 10 }, motion: { duration: { normal: 160 } } },
  ocean,
);

const basePadding = spacing.md;
const panelBackground = denseOcean.colors.surface;
```

The presets are `lucarix`, `minimal`, `gold`, `midnight`, `ocean`, `emerald`, and `sunset`. Each has `light` and `dark` themes. `lightTheme` and `darkTheme` are shortcuts for the Lucarix pair. Apps select a color scheme using their platform's theme preference.

`resolveTheme({ colorScheme, preset, overrides, reducedMotion })` resolves a preset and optional overrides. A reduced-motion selection zeroes its durations while retaining other overrides. The web and native theme providers both use this resolver.

The default preset uses Lucarix rose `#CB2957` in light mode. In dark mode it uses a lighter coral `#E87980` for readable text and keeps the original coral `#D96668` on focus rings. The Gold preset pairs `#855B08` with light surfaces and `#F4C95D` with dark surfaces.

## Token groups

| Group              | Values                                                                         |
| ------------------ | ------------------------------------------------------------------------------ |
| `colors`           | Backgrounds, surfaces, text, borders, primary states, focus, and status colors |
| `spacing`, `radii` | Numeric layout spacing and corner radii                                        |
| `typography`       | Font roles, sizes, weights, line heights, and letter spacing                   |
| `breakpoints`      | Minimum viewport widths                                                        |
| `density`          | Multipliers for compact, comfortable, and spacious layout                      |
| `motion`           | Durations in milliseconds and cubic Bézier tuples                              |

Length tokens are unitless. Interpret them as CSS pixels on web and logical pixels on native. A `null` font family delegates the choice to the renderer. Keep native font scaling and minimum touch target sizes when applying density. Use `motion.duration.instant` for transitions when reduced motion is active.

## Customize a theme

`createTheme(overrides, base)` takes named overrides and defaults to `lightTheme`. It merges each token scale and returns a read-only theme. Use a dark base for custom dark themes.

```ts
import { createTheme, lightTheme } from "@lucarix/tokens";
import type { ThemeOverrides } from "@lucarix/tokens";

const overrides = {
  colors: {
    primary: "#075985",
    primaryHover: "#0C4A6E",
    primaryPressed: "#0B3955",
    onPrimary: "#FFFFFF",
    focusRing: "#075985",
  },
  radii: { lg: 16 },
  typography: { fontSize: { md: 17 }, lineHeight: { md: 25 } },
} satisfies ThemeOverrides;

const customLight = createTheme(overrides, lightTheme);
```

Pair label colors with their matching fill colors, such as `onPrimary` on `primary` and `onDanger` on `danger`. Use `borderStrong` for control boundaries and `focusRing` for focus indicators. Check those pairings again when customizing palettes.

## Validate locally

From the monorepo root, run:

```powershell
npm run typecheck -w @lucarix/tokens
npm run lint -w @lucarix/tokens
npm run test:coverage -w @lucarix/tokens
npm run build -w @lucarix/tokens
npm pack --dry-run -w @lucarix/tokens
```
