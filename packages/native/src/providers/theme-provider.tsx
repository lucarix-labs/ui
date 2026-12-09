import { useReducedMotion } from "@lucarix/hooks/native";
import { resolveTheme } from "@lucarix/tokens";
import type {
  ColorScheme,
  Theme,
  ThemeDensity,
  ThemeMode,
  ThemeOverridesByScheme,
  ThemePreset,
} from "@lucarix/tokens";
import * as React from "react";
import { useColorScheme } from "react-native";

export interface ThemeProviderProps {
  children?: React.ReactNode;
  mode?: ThemeMode;
  defaultMode?: ThemeMode;
  onModeChange?: (mode: ThemeMode) => void;
  preset?: ThemePreset;
  overrides?: ThemeOverridesByScheme;
  density?: ThemeDensity;
}

export interface ThemeContextValue {
  readonly mode: ThemeMode;
  readonly colorScheme: ColorScheme;
  readonly theme: Theme;
  readonly density: ThemeDensity;
  readonly reducedMotion: boolean;
  readonly setMode: (mode: ThemeMode) => void;
}

const ThemeContext = React.createContext<ThemeContextValue | undefined>(
  undefined,
);

export function ThemeProvider({
  children,
  mode: controlledMode,
  defaultMode = "system",
  onModeChange,
  preset = "lucarix",
  overrides,
  density = "comfortable",
}: ThemeProviderProps) {
  const [localMode, setLocalMode] = React.useState(defaultMode);
  const mode = controlledMode ?? localMode;
  const systemColorScheme = useColorScheme();
  const colorScheme =
    mode === "system"
      ? systemColorScheme === "dark"
        ? "dark"
        : "light"
      : mode;
  const reducedMotion = useReducedMotion();

  const schemeOverrides = overrides?.[colorScheme];
  const theme = React.useMemo(
    () =>
      resolveTheme({
        colorScheme,
        preset,
        overrides: schemeOverrides,
        reducedMotion,
      }),
    [colorScheme, preset, schemeOverrides, reducedMotion],
  );
  const isControlled = controlledMode !== undefined;
  const setMode = React.useCallback(
    (nextMode: ThemeMode) => {
      if (!isControlled) setLocalMode(nextMode);
      onModeChange?.(nextMode);
    },
    [isControlled, onModeChange],
  );
  const value = React.useMemo(
    () => ({ mode, colorScheme, theme, density, reducedMotion, setMode }),
    [mode, colorScheme, theme, density, reducedMotion, setMode],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const value = React.useContext(ThemeContext);

  if (value === undefined) {
    throw new Error(
      "useTheme must be used within a ThemeProvider from @lucarix/native.",
    );
  }

  return value;
}
