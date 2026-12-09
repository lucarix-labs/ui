# @lucarix/hooks

Reusable state and preference hooks for React, Next.js, and React Native. The package has no runtime dependencies beyond its framework peers. The root export uses React only.

```sh
npm install @lucarix/hooks
```

## Shared hooks

Import these hooks from `@lucarix/hooks` on any platform.

| Hook                                 | Behavior                                                                                                                                                            |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useToggle(initialValue = false)`    | Returns `[value, toggle, setValue]`. The toggle uses the latest queued state, and the setter also accepts React functional updates.                                 |
| `useDisclosure(defaultOpen = false)` | Returns `{ isOpen, open, close, toggle, setOpen }` for a dialog, accordion, toast, or another open/closed control.                                                  |
| `useDebouncedValue(value, delayMs)`  | Returns the initial value immediately. Subsequent values settle after the delay. Changes to the value or delay restart a pending update. Unmount cancels the timer. |

The initial toggle and disclosure values are applied once. The actions keep a stable identity across renders. `useDebouncedValue` accepts any value, including functions. Pass a stable reference when an object or function should count as the same value across renders.

```tsx
import { useDebouncedValue, useDisclosure, useToggle } from "@lucarix/hooks";
import { useState } from "react";

export function SearchPreview() {
  const [query, setQuery] = useState("");
  const settledQuery = useDebouncedValue(query, 250);
  const [compact, toggleCompact] = useToggle();
  const details = useDisclosure();

  return (
    <section>
      <label>
        Search
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <button type="button" aria-pressed={compact} onClick={toggleCompact}>
        Compact layout
      </button>
      <button
        type="button"
        aria-expanded={details.isOpen}
        onClick={details.toggle}
      >
        Search preview
      </button>
      {details.isOpen && <p>{settledQuery || "Enter a search term."}</p>}
    </section>
  );
}
```

## Web preferences

Use `@lucarix/hooks/web` in React or Next.js Client Components. `useMediaQuery(query, serverMatch = false)` tracks changes to a browser media query. `serverMatch` supplies the first render for SSR and hydration. Pass `undefined` to disable the query and return `false`. Browsers without `matchMedia` also return `false`.

```tsx
"use client";

import { useMediaQuery, useReducedMotion } from "@lucarix/hooks/web";

export function LayoutPreference() {
  const wide = useMediaQuery("(min-width: 48rem)");
  const reduceMotion = useReducedMotion();
  return (
    <p>{`${wide ? "Wide" : "Compact"} layout. ${reduceMotion ? "Reduced motion." : "Standard motion."}`}</p>
  );
}
```

## Native preferences

`@lucarix/hooks/native` exposes `useReducedMotion()` for React Native CLI and Expo. It starts at `false`, reads the system preference asynchronously, and follows native change events until unmount. The last event takes precedence over a slower initial read.

```tsx
import { useToggle } from "@lucarix/hooks";
import { useReducedMotion } from "@lucarix/hooks/native";
import { Button, Text, View } from "react-native";

export function Preferences() {
  const [details, toggleDetails] = useToggle();
  const reduceMotion = useReducedMotion();
  return (
    <View>
      <Button
        title={details ? "Hide motion details" : "Show motion details"}
        onPress={toggleDetails}
      />
      {details && (
        <Text>{reduceMotion ? "Reduced motion" : "Standard motion"}</Text>
      )}
    </View>
  );
}
```

The shared and web exports support React 18.2 and React 19. The native export targets React Native 0.88 with its compatible React version.
