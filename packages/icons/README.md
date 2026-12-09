# @lucarix/icons

Lucarix outline icons share 24-unit artwork across React and React Native. Each named export renders an SVG with adjustable size, color, and stroke width.

## React and Next.js

```sh
npm install @lucarix/icons
```

```tsx
import { ArrowRight, Check } from "@lucarix/icons";

export function Status() {
  return (
    <>
      <p>
        <Check size={16} /> Saved
      </p>
      <ArrowRight
        label="Forward direction"
        direction="rtl"
        color="currentColor"
      />
    </>
  );
}
```

The web entry inherits the text color by default and works in Next.js Server Components. It requires React 18.2 or 19 and can be installed independently of React Native. Import named icons so supported bundlers can remove unused artwork.

## React Native CLI and Expo

Install the package and SVG renderer in the app. For React Native CLI, run `npm install @lucarix/icons react-native-svg` and run `npx pod-install` for iOS. For Expo, run `npm install @lucarix/icons` and `npx expo install react-native-svg`.

```tsx
import { ArrowRight, Check } from "@lucarix/icons/native";
import { useTheme } from "@lucarix/native";
import { I18nManager, View } from "react-native";

export function Status() {
  const { theme } = useTheme();
  return (
    <View>
      <Check label="Saved" size={18} color={theme.colors.foreground} />
      <ArrowRight
        label="Forward direction"
        direction={I18nManager.isRTL ? "rtl" : "ltr"}
        color={theme.colors.primary}
      />
    </View>
  );
}
```

The native entry supports React Native 0.88 and `react-native-svg` 15.13 or later in the 15.x range. The theme hook in the example uses the existing Lucarix `ThemeProvider`. You can pass any React Native `ColorValue` directly.

## Catalog

- Navigation: `ArrowLeft`, `ArrowRight`, `ChevronDown`, `ChevronRight`, `Globe`.
- Actions: `Close`, `Download`, `Plus`, `RotateCcw`, `Settings`.
- Status and appearance: `Bell`, `Check`, `CircleAlert`, `Info`, `Mail`, `Moon`, `Sun`.

## Props

| Prop          | Default                                    | Behavior                                                                                                                                    |
| ------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `size`        | `24`                                       | Sets width and height in CSS pixels or native layout units.                                                                                 |
| `strokeWidth` | `1.75`                                     | Sets line weight in the 24-unit view box.                                                                                                   |
| `color`       | `currentColor` on web, `#000000` on native | Sets the outline color. Use a theme color on native to match light and dark modes.                                                          |
| `label`       | Omitted                                    | Exposes a standalone icon as a named image. Icons with empty or omitted labels are decorative. Give icon buttons their own accessible name. |
| `direction`   | `ltr`                                      | Set `rtl` to mirror `ArrowLeft`, `ArrowRight`, and `ChevronRight`. Other glyphs keep their orientation.                                     |
| `style`       | Omitted                                    | Accepts React CSS properties or native view styles.                                                                                         |
| `className`   | Omitted                                    | Adds a CSS class on web.                                                                                                                    |
| `testID`      | Omitted                                    | Sets `data-testid` on web and `testID` on native.                                                                                           |
