import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react-native";
import * as React from "react";
import {
  AccessibilityInfo,
  Appearance,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ThemeProvider, useTheme } from "../src/index";
import type { ThemeProviderProps } from "../src/index";

jest.unmock("react-native/Libraries/Utilities/useColorScheme");

function mockPreferences() {
  let colorScheme: "light" | "dark" | null = null;
  const appearanceListeners = new Set<() => void>();
  const motionListeners = new Set<(enabled: boolean) => void>();
  const removeMotionListener = jest.fn();

  jest
    .spyOn(Appearance, "getColorScheme")
    .mockImplementation(() => colorScheme);
  jest.spyOn(Appearance, "addChangeListener").mockImplementation((callback) => {
    const notify = () => callback({ colorScheme });
    appearanceListeners.add(notify);
    return { remove: () => appearanceListeners.delete(notify) };
  });
  const readMotionPreference = jest
    .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
    .mockResolvedValue(false);
  jest
    .spyOn(AccessibilityInfo, "addEventListener")
    .mockImplementation((event, callback) => {
      if (event !== "reduceMotionChanged")
        throw new Error("Unexpected accessibility event.");
      const notify = (enabled: boolean) => callback(enabled);
      motionListeners.add(notify);
      return {
        remove() {
          motionListeners.delete(notify);
          removeMotionListener();
        },
      };
    });

  return {
    async changeScheme(next: "light" | "dark" | null) {
      await act(() => {
        colorScheme = next;
        appearanceListeners.forEach((notify) => notify());
      });
    },
    notifyMotion(enabled: boolean) {
      motionListeners.forEach((notify) => notify(enabled));
    },
    readMotionPreference,
    removeMotionListener,
  };
}

function Probe() {
  const { mode, colorScheme, density, reducedMotion, theme, setMode } =
    useTheme();
  const styles = StyleSheet.create({
    container: {
      backgroundColor: theme.colors.surface,
      padding: theme.spacing.md,
    },
    text: {
      color: theme.colors.foreground,
      fontSize: theme.typography.fontSize.md,
    },
  });

  return (
    <View accessibilityLabel="Theme sample" style={styles.container}>
      <Text accessibilityLabel="Theme state" style={styles.text}>
        {[
          mode,
          colorScheme,
          density,
          reducedMotion,
          theme.motion.duration.normal,
        ].join(":")}
      </Text>
      <Pressable accessibilityRole="button" onPress={() => setMode("dark")}>
        <Text>Use dark</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => setMode("system")}>
        <Text>Follow system</Text>
      </Pressable>
    </View>
  );
}

function renderProvider(props: ThemeProviderProps = {}) {
  return render(React.createElement(ThemeProvider, props, <Probe />));
}

describe("native ThemeProvider", () => {
  let preferences: ReturnType<typeof mockPreferences>;

  beforeEach(() => {
    preferences = mockPreferences();
  });

  afterEach(async () => {
    await cleanup();
    jest.restoreAllMocks();
  });

  it("supplies theme tokens to StyleSheet and preserves native font scaling by default", async () => {
    await renderProvider({
      mode: "dark",
      preset: "ocean",
      density: "compact",
      overrides: {
        dark: { spacing: { md: 18 }, typography: { fontSize: { md: 17 } } },
      },
    });
    expect(screen.getByLabelText("Theme sample")).toHaveStyle({
      backgroundColor: "#121A2B",
      padding: 18,
    });
    expect(screen.getByLabelText("Theme state")).toHaveStyle({
      color: "#F8FAFC",
      fontSize: 17,
    });
    expect(screen.getByLabelText("Theme state")).not.toHaveProp(
      "allowFontScaling",
      false,
    );
    expect(screen.getByText("dark:dark:compact:false:200")).toBeOnTheScreen();
  });

  it("follows Appearance events and switches back to system after an uncontrolled selection", async () => {
    const onModeChange = jest.fn();
    await renderProvider({ onModeChange });
    expect(
      screen.getByText("system:light:comfortable:false:200"),
    ).toBeOnTheScreen();
    await preferences.changeScheme("dark");
    expect(
      screen.getByText("system:dark:comfortable:false:200"),
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Use dark" }));
    await preferences.changeScheme("light");
    expect(
      screen.getByText("dark:dark:comfortable:false:200"),
    ).toBeOnTheScreen();
    await fireEvent.press(
      screen.getByRole("button", { name: "Follow system" }),
    );
    expect(
      screen.getByText("system:light:comfortable:false:200"),
    ).toBeOnTheScreen();
    expect(onModeChange.mock.calls).toEqual([["dark"], ["system"]]);
  });

  it("leaves a controlled mode in effect until the parent changes it", async () => {
    const onModeChange = jest.fn();
    const { rerender } = await renderProvider({
      mode: "light",
      defaultMode: "dark",
      onModeChange,
    });
    await fireEvent.press(screen.getByRole("button", { name: "Use dark" }));
    expect(onModeChange).toHaveBeenCalledWith("dark");
    expect(
      screen.getByText("light:light:comfortable:false:200"),
    ).toBeOnTheScreen();
    await rerender(
      <ThemeProvider mode="dark" onModeChange={onModeChange}>
        <Probe />
      </ThemeProvider>,
    );
    expect(
      screen.getByText("dark:dark:comfortable:false:200"),
    ).toBeOnTheScreen();
  });

  it("applies the initial reduced-motion setting and cleans up the native listener", async () => {
    preferences.readMotionPreference.mockResolvedValue(true);
    const { unmount } = await renderProvider({
      overrides: { light: { motion: { duration: { normal: 250 } } } },
    });
    expect(
      screen.getByText("system:light:comfortable:true:0"),
    ).toBeOnTheScreen();
    await act(() => preferences.notifyMotion(false));
    expect(
      screen.getByText("system:light:comfortable:false:250"),
    ).toBeOnTheScreen();
    await unmount();
    expect(preferences.removeMotionListener).toHaveBeenCalledTimes(1);
  });

  it("keeps a new accessibility event when the initial reading resolves later", async () => {
    let resolveInitial: ((enabled: boolean) => void) | undefined;
    preferences.readMotionPreference.mockReturnValue(
      new Promise<boolean>((resolve) => {
        resolveInitial = resolve;
      }),
    );
    await renderProvider();

    await act(() => {
      preferences.notifyMotion(true);
      resolveInitial?.(false);
    });
    expect(
      screen.getByText("system:light:comfortable:true:0"),
    ).toBeOnTheScreen();
  });

  it("diagnoses hooks used outside the provider", async () => {
    await expect(renderHook(useTheme)).rejects.toThrow(
      /ThemeProvider from @lucarix\/native/,
    );
  });
});
