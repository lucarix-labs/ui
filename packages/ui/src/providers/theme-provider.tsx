import { useMediaQuery, useReducedMotion } from "@lucarix/hooks/web";
import { resolveTheme } from "@lucarix/tokens";
import type {
  ColorScheme,
  Theme,
  ThemeDensity,
  ThemeMode,
  ThemeOverridesByScheme,
  ThemePreset,
} from "@lucarix/tokens";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { CSSProperties, ReactNode } from "react";
import { themeStyle } from "./theme-style.js";

export interface ThemeProviderProps {
  children?: ReactNode;
  mode?: ThemeMode;
  defaultMode?: ThemeMode;
  onModeChange?: (mode: ThemeMode) => void;
  preset?: ThemePreset;
  overrides?: ThemeOverridesByScheme;
  density?: ThemeDensity;
  ssrColorScheme?: ColorScheme;
  className?: string;
  dir?: "ltr" | "rtl" | "auto";
}

export interface ThemeContextValue {
  readonly mode: ThemeMode;
  readonly colorScheme: ColorScheme;
  readonly theme: Theme;
  readonly density: ThemeDensity;
  readonly reducedMotion: boolean;
  readonly setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);
const ThemeScopeContext = createContext<
  { style: CSSProperties; dir: ThemeProviderProps["dir"] } | undefined
>(undefined);
const darkQuery = "(prefers-color-scheme: dark)";

export function ThemeProvider({
  children,
  mode: controlledMode,
  defaultMode = "system",
  onModeChange,
  preset = "lucarix",
  overrides,
  density = "comfortable",
  ssrColorScheme = "light",
  className,
  dir,
}: ThemeProviderProps) {
  const inheritedScope = useThemeScope();
  const [localMode, setLocalMode] = useState(defaultMode);
  const mode = controlledMode ?? localMode;
  const systemDark = useMediaQuery(
    mode === "system" ? darkQuery : undefined,
    ssrColorScheme === "dark",
  );
  const colorScheme =
    mode === "system" ? (systemDark ? "dark" : "light") : mode;
  const reducedMotion = useReducedMotion();

  const schemeOverrides = overrides?.[colorScheme];
  const theme = useMemo(
    () =>
      resolveTheme({
        colorScheme,
        preset,
        overrides: schemeOverrides,
        reducedMotion,
      }),
    [colorScheme, preset, schemeOverrides, reducedMotion],
  );
  const style = useMemo(() => themeStyle(theme, density), [theme, density]);
  const scopeDirection = dir ?? inheritedScope?.dir;
  const scope = useMemo(
    () => ({ style, dir: scopeDirection }),
    [style, scopeDirection],
  );
  const isControlled = controlledMode !== undefined;
  const setMode = useCallback(
    (nextMode: ThemeMode) => {
      if (!isControlled) setLocalMode(nextMode);
      onModeChange?.(nextMode);
    },
    [isControlled, onModeChange],
  );
  const value = useMemo(
    () => ({ mode, colorScheme, theme, density, reducedMotion, setMode }),
    [mode, colorScheme, theme, density, reducedMotion, setMode],
  );

  return (
    <ThemeContext.Provider value={value}>
      <div
        className={className}
        data-lucarix-theme={colorScheme}
        data-lucarix-density={density}
        dir={dir}
        style={style}
      >
        <ThemeScopeContext.Provider value={scope}>
          {children}
        </ThemeScopeContext.Provider>
      </div>
    </ThemeContext.Provider>
  );
}

export function useThemeScope() {
  return useContext(ThemeScopeContext);
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);

  if (value === undefined) {
    throw new Error(
      "useTheme must be used within a ThemeProvider from @lucarix/ui.",
    );
  }

  return value;
}
