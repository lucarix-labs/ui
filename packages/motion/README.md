# @lucarix/motion

Use `Motion` to reveal content while preserving its layout and child state. The web entry uses CSS transitions. The native entry uses React Native Animated with the native driver. Both respect the device's reduced motion setting and use the shared Lucarix easing curves.

## React and Next.js

```tsx
"use client";
import { useState } from "react";
import { Motion } from "@lucarix/motion";

export function Receipt() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>
        Toggle receipt
      </button>
      <Motion visible={open} preset="slide" distance={12} duration={240}>
        Payment received
      </Motion>
    </>
  );
}
```

## React Native CLI and Expo

```tsx
import { useState } from "react";
import { Button, Text } from "react-native";
import { Motion } from "@lucarix/motion/native";

export function Receipt() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button title="Toggle receipt" onPress={() => setOpen(!open)} />
      <Motion visible={open} preset="scale">
        <Text>Payment received</Text>
      </Motion>
    </>
  );
}
```

The first render uses the supplied visibility. Changing `visible` animates opacity, optionally with a vertical slide or scale. The default preset is `fade`. The duration defaults to 200 ms and slide distance to 16 layout units. Use a negative distance to enter from above. Pass `reducedMotion` to skip transitions even when the system permits them. A hidden wrapper keeps its space and excludes its content from pointer and accessibility navigation. Move focus outside before hiding an interactive section. Apply additional transforms or opacity to a child.
