# @lucarix/native

The [extended component guide](EXTENDED.md) covers native scheduling, form controls, navigation, and overlays.

The [advanced component guide](ADVANCED.md) covers app bars, safe areas, list actions, pull-to-refresh, and keyboard-aware screens.

Lucarix UI provides a theme provider and 33 foundation components for React Native CLI and Expo. The [field examples](FOUNDATION.md#labels-feedback-and-search) cover inside labels, email feedback and paged selection. It supplies platform-independent tokens and follows the device's color scheme and reduced-motion preference. See the [foundation guide](FOUNDATION.md) for the component API and usage.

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

## Advanced fields and forms

Use `CurrencyInput`, `PercentageInput`, `PhoneInput`, `PasswordInput`, `OtpInput`, `MultiSelect`, `DateRangePicker` and `FormErrorSummary` with the same value shapes on web and mobile. Format amounts from decimal strings, preserve leading zeros in codes and use calendar dates for ranges.

```tsx
<MultiSelect
  label="Teams"
  labelPlacement="inside"
  options={["Design", "Engineering", "Marketing"].map(label => ({label, value: label}))}
  searchable pageSize={2} maxSelected={2} clearable
/>
```

For stepped forms, use `bindInput` and `bindMultiSelect` from `@lucarix/forms`. The form owns validation when bound. Use `rules` to validate even after an earlier step unmounts.

