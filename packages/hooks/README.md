# @lucarix/hooks

Reusable state and preference hooks for React, Next.js, and React Native. The package has no runtime dependencies beyond its framework peers. The root export uses React only.

```sh
npm install @lucarix/hooks
```

## Field utilities

- `textRule({ type, required, minLength, maxLength, messages, validate })` returns a synchronous validator. It produces the first message or undefined. Email is the built-in syntax check. Empty optional values skip built-in length and email checks. A supplied validator can apply domain-specific checks.
- `useFieldFeedback(value, initial, rules, options)` shares validation timing and character counts between web and native controls. Call `change(next)`, `blur()` and `reset()` from the host. An explicit error takes priority.
- `useOptionList(props, value, open)` provides the current page, selection, query and result state for a picker. Call `search(query)`, `goTo(page)` and `retry()` for navigation. Call `remember(option)` before closing after a remote selection. Pass `options` for local filtering or `loadOptions` for remote pages. Remote requests receive a one-based page, a page size, the raw query and an abort signal. Results contain the current page's options and the total number of matches.

## Formatted fields

- `currencyCodec` converts locale-specific editing text to a decimal string. Its `format`, `parse`, `edit` and `validate` helpers also support custom controls. The defaults are INR and en-IN.
- `useCurrencyField`, `usePhoneField` and `useOtpField` expose a display value, input handler, validation and reset. Use controlled `value` with `onValueChange` or uncontrolled `defaultValue`.
- `useMultiSelection` retains labels between option pages, limits selection and keeps disabled choices locked. `useDateRange` supplies two picker bindings with linked constraints.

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

## Formatted values and pagination

`percentageCodec({ locale: "de-DE", fractionDigits: 1 }).parse("12,5 %")` returns `"12.5"`. The corresponding `usePercentageField` hook handles editing, formatting and validation. Use `countryPhoneNumber("020 7946 0018", "GB")` to normalize a valid UK number. The country-aware parser uses libphonenumber-js metadata and returns editable text for incomplete numbers.

For `useOptionList`, a loader can return an OptionPage with a total or a CursorPage with nextCursor. The initial cursor is null. Return null at the end. Pass the supplied signal to fetch to cancel outdated requests. Use pageText for display, since cursor pages only report the known navigation range.
