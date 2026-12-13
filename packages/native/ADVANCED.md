# Advanced React Native components

Use these components inside `ThemeProvider` from `@lucarix/native`. The package supports React Native CLI and Expo and keeps React and React Native as peer dependencies.

The React Native playground includes a report inbox with all seven components. Open **Try advanced controls** to use it. See `apps/native-demo/AdvancedPlayground.tsx` in the workspace for the complete example.

## Screen layout and refresh

```tsx
import { useState } from "react";
import {
  AppBar,
  Button,
  KeyboardAwareContainer,
  PullToRefresh,
  SafeArea,
  Text,
} from "@lucarix/native";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

function Inbox({ reload }: { reload: () => Promise<void> }) {
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  async function refresh() {
    if (refreshing) return;
    setRefreshing(true);
    setError(false);
    try {
      await reload();
    } catch {
      setError(true);
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <SafeArea insets={insets} style={{ flex: 1 }}>
      <AppBar
        title="Report inbox"
        subtitle="Weekly summaries"
        trailing={
          <Button onPress={() => void refresh()} loading={refreshing}>
            Refresh
          </Button>
        }
      />
      <KeyboardAwareContainer
        refreshControl={
          <PullToRefresh
            refreshing={refreshing}
            onRefresh={() => void refresh()}
          />
        }
      >
        <Text accessibilityLiveRegion="polite">
          {error ? "Inbox refresh failed." : "Weekly summaries"}
        </Text>
      </KeyboardAwareContainer>
    </SafeArea>
  );
}

export function InboxScreen({ reload }: { reload: () => Promise<void> }) {
  return (
    <SafeAreaProvider>
      <Inbox reload={reload} />
    </SafeAreaProvider>
  );
}
```

- **AppBar** accepts a title, optional subtitle, and leading and trailing content. Give icon-only buttons accessible names.
- **SafeArea** takes physical insets from your app’s safe-area provider. The example uses `react-native-safe-area-context`. Pass `edges` when an ancestor already covers part of the safe area and apply content padding to a child. Place drawers, bottom sheets and action sheets inside `SafeArea` so they can also use the full physical insets in their separate modal window. The screen's `edges` selection only affects the screen itself.
- **KeyboardAwareContainer** adjusts the scrolling viewport with padding on iOS and height on Android, including edge-to-edge screens. Use `behavior` and `keyboardVerticalOffset` for custom keyboard or header layouts. Pass `enabled={false}` if an ancestor handles keyboard avoidance. Give the container bounded height through a flex parent.
- **PullToRefresh** attaches to a scroll view via `refreshControl`. Its `refreshing` prop reflects the application’s async operation. Start the gesture at the top of the scroll view and provide a refresh button for people who prefer a tap or use assistive technology.

## Report actions

```tsx
import { useState } from "react";
import {
  ActionSheet,
  ListItem,
  Stack,
  SwipeableRow,
  Text,
} from "@lucarix/native";

export function ReportActions() {
  const [archived, setArchived] = useState(false);
  const [feedback, setFeedback] = useState("");

  return (
    <Stack>
      <ActionSheet
        title="Inbox actions"
        triggerLabel="Open inbox actions"
        items={[
          { id: "restore", label: "Restore report", disabled: !archived },
        ]}
        onSelect={() => {
          setArchived(false);
          setFeedback("Report restored.");
        }}
      />
      {archived ? (
        <Text>One archived report</Text>
      ) : (
        <SwipeableRow
          label="Delivery summary"
          action={{
            label: "Archive",
            tone: "danger",
            onPress: () => {
              setArchived(true);
              setFeedback("Report archived.");
            },
          }}
        >
          <ListItem
            title="Delivery summary"
            description="Ready for review"
            onPress={() => setFeedback("Delivery summary opened.")}
          />
        </SwipeableRow>
      )}
      <Text accessibilityLiveRegion="polite">{feedback}</Text>
    </Stack>
  );
}
```

- **ListItem** is a display row or a named button when given `onPress`. Use leading and trailing slots for row content. Give separately actionable controls their own position outside an interactive row.
- **SwipeableRow** reveals one logical end action. It uses a horizontal gesture threshold so a vertical scroll can proceed, mirrors the gesture in RTL, and follows reduced motion. Its visible **Actions** button exposes the same operation. `open` and `onOpenChange` support controlled rows and `defaultOpen` sets the initial state. Use a short action label and an action sheet for longer menus.
- **ActionSheet** uses the shared native modal with an optional trigger, disabled and destructive items, and a Cancel action. Use `open` and `onOpenChange` for an externally controlled sheet. Android Back dismisses it. A built-in trigger receives accessibility focus again on dismissal.

Each component exports its `Props` type. The action models are `SwipeAction` and `ActionSheetItem`. [React Native refresh control](https://reactnative.dev/docs/refreshcontrol) · [Keyboard avoiding view](https://reactnative.dev/docs/keyboardavoidingview) · [Safe-area context](https://appandflow.github.io/react-native-safe-area-context/api/safe-area-view/)
