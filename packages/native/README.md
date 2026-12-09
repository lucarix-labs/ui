# @lucarix/native

The [extended component guide](EXTENDED.md) covers native scheduling, form controls, navigation, and overlays.

The [advanced component guide](ADVANCED.md) covers app bars, safe areas, list actions, pull-to-refresh, and keyboard-aware screens.

Lucarix UI provides a theme provider and 25 foundation components for React Native CLI and Expo. It supplies platform-independent tokens and follows the device's color scheme and reduced-motion preference. See the [foundation guide](FOUNDATION.md) for the component API and usage.

```tsx
import { ThemeProvider, useTheme } from "@lucarix/native";
import { StyleSheet, Text } from "react-native";

function Welcome() {
  const { theme } = useTheme();
  const styles = StyleSheet.create({
    text: {
      color: theme.colors.foreground,
      padding: theme.spacing.md,
      fontSize: theme.typography.fontSize.md,
    },
  });

  return <Text style={styles.text}>Welcome to Lucarix UI</Text>;
}

export default function App() {
  return (
    <ThemeProvider defaultMode="system" preset="ocean">
      <Welcome />
    </ThemeProvider>
  );
}
```

`useTheme()` exposes `mode`, the resolved `colorScheme`, `theme`, `density`, `reducedMotion`, and `setMode`. Use `mode` and `onModeChange` for a controlled selection, or `defaultMode` for provider-managed selection. Use `overrides.light` and `overrides.dark` to customize each scheme.

The provider uses React context and renders its children directly. Apply tokens with native styles and keep your app's native layout direction and font-scaling settings. Reduced motion sets the resolved duration tokens to zero.
