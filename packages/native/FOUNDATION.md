# React Native foundation components

Use React Native 0.88 with a compatible React 19.3 release. The local playground uses React Native CLI. The same public components work in an Expo consumer with compatible framework versions.

From the LucarixUI root, run `npm install` and `npm run build`. In a project consuming the package after publication, use `npm install @lucarix/native`. Wrap the consuming subtree in `ThemeProvider`.

```tsx
import { ThemeProvider } from "@lucarix/native";

export function App({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider defaultMode="system" preset="ocean">
      {children}
    </ThemeProvider>
  );
}
```

## Actions and fields

| Component    | Props and accessibility                                                                                                                         |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`     | Takes `onPress`, `size`, `variant`, `tone`, icons and `loading`. Loading blocks activation and exposes a busy state.                            |
| `IconButton` | Takes an `icon` and a text `label` for the action. It shares the button variants and loading behavior.                                          |
| `Input`      | Extends native `TextInput` props. Set `invalid` for the error border and provide an accessible hint or error message.                           |
| `Textarea`   | Shares the input API and accepts `rows` for the minimum height. Native text can scroll inside the field.                                        |
| `Label`      | Displays a visible label. `required` adds a marker. Supply a matching `accessibilityLabel` to the associated native field.                      |
| `Checkbox`   | Binary check state with `checked` or `defaultChecked` and `onCheckedChange`. Give each control a `label`.                                       |
| `Radio`      | Selects an option. Wrap options in `RadioGroup` for mutual exclusion. Use `value` or `defaultValue` on the group.                               |
| `Switch`     | Native switch with controlled `value` or `defaultValue`. Use `onValueChange` and a stable accessible label.                                     |
| `Select`     | Single-choice modal list. Accepts a `label`, `options`, `placeholder`, `value` or `defaultValue`, and `onValueChange`. Options can be disabled. |

```tsx
import {
  Button,
  Checkbox,
  IconButton,
  Input,
  Label,
  Radio,
  RadioGroup,
  Select,
  Stack,
  Switch,
  Textarea,
} from "@lucarix/native";

export function Preferences({
  refreshIcon,
  onSave,
}: {
  refreshIcon: React.ReactNode;
  onSave: () => void;
}) {
  return (
    <Stack>
      <Label required>Work email</Label>
      <Input
        accessibilityLabel="Work email"
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <Label>Delivery notes</Label>
      <Textarea accessibilityLabel="Delivery notes" rows={3} />
      <Checkbox label="Email me a copy" />
      <RadioGroup accessibilityLabel="Frequency" defaultValue="weekly">
        <Radio value="weekly" label="Weekly" />
        <Radio value="daily" label="Daily" />
      </RadioGroup>
      <Switch accessibilityLabel="Quiet hours" />
      <Select
        label="Timezone"
        options={[{ value: "india", label: "Asia/Kolkata" }]}
      />
      <Stack direction="row" wrap>
        <Button onPress={onSave}>Save preferences</Button>
        <IconButton icon={refreshIcon} label="Refresh preview" />
      </Stack>
    </Stack>
  );
}
```

## Layout, display and feedback

| Component   | Props and behavior                                                                                                |
| ----------- | ----------------------------------------------------------------------------------------------------------------- |
| `Container` | Uses a token breakpoint for maximum width. Use `size="fluid"` to fill the parent.                                 |
| `Stack`     | Supports row or column layout, token spacing, wrapping, alignment and justification.                              |
| `Divider`   | A horizontal or vertical separator. Set `decorative={false}` when it carries meaning.                             |
| `Card`      | Themed surface with `outlined` and `filled` variants.                                                             |
| `Avatar`    | Uses `name` as its accessible label and initials. Accepts an image URI through `src`, a fallback and three sizes. |
| `Badge`     | Displays a visible status with neutral, success, warning, danger or info tone.                                    |
| `Text`      | Applies token typography and an optional muted tone. Native font scaling remains available.                       |
| `Heading`   | Uses token heading typography and the native header role.                                                         |
| `Spinner`   | Uses a native activity indicator or a stationary reduced-motion indicator. A `label` exposes a progress role.     |
| `Skeleton`  | Decorative loading shape with `rounded` and `circle` variants. Set its dimensions through `style`.                |
| `Progress`  | Requires a `label`, accepts `value`, `max` and `size`. Omitting the value gives it an indeterminate busy state.   |
| `Alert`     | Displays a heading and status tone. Use the optional `live` prop for Android announcements.                       |

```tsx
import {
  Alert,
  Avatar,
  Badge,
  Card,
  Container,
  Divider,
  Heading,
  Progress,
  Skeleton,
  Spinner,
  Stack,
  Text,
} from "@lucarix/native";

export function ImportStatus({
  loading,
  uploaded,
}: {
  loading: boolean;
  uploaded: number;
}) {
  return (
    <Container size="sm">
      <Card>
        <Stack>
          <Stack direction="row" align="center" wrap>
            <Avatar name="Asha Raman" decorative />
            <Heading size="lg">Asha Raman</Heading>
            <Badge tone="info">Import</Badge>
          </Stack>
          <Divider />
          {loading ? (
            <Stack>
              <Spinner label="Reading import file" />
              <Skeleton />
            </Stack>
          ) : (
            <Stack>
              <Text>Uploading records</Text>
              <Progress label="Records uploaded" value={uploaded} />
              {uploaded === 100 && (
                <Alert tone="success" heading="Import complete" />
              )}
            </Stack>
          )}
        </Stack>
      </Card>
    </Container>
  );
}
```

## Dialog, tabs, accordion and toast

- `Dialog` uses the native modal window. `DialogContent.label` supplies its visible heading. Use `DialogTrigger`, `DialogDescription` and `DialogClose` to compose it. Android Back requests dismissal. Set `dismissOnBackdropPress={false}` when a background tap should leave it open.
- `Tabs` supports controlled or default selection and horizontal or vertical layout. Match trigger and panel `value` props. `forceMount` retains a hidden panel's state.
- `Accordion` supports single or multiple selection, controlled or default values, and disabled items. Use a trigger and content within each item. A collapsible single accordion can close its last selection.
- `Toast` supports controlled or default open state, status tones, an optional announcement, custom duration and actionable buttons. Place toasts as children of `ToastViewport`. The viewport is positioned relative to its containing view. Use safe-area padding at the app level. An infinite duration keeps the toast open until dismissed.

```tsx
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTrigger,
  Stack,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@lucarix/native";

export function Details() {
  return (
    <ToastProvider>
      <Stack style={{ flex: 1 }}>
        <Dialog>
          <DialogTrigger>Review delivery</DialogTrigger>
          <DialogContent label="Review delivery">
            <DialogDescription>Reports go out every Friday.</DialogDescription>
            <DialogClose>Done</DialogClose>
          </DialogContent>
        </Dialog>
        <Tabs defaultValue="activity">
          <TabsList accessibilityLabel="Workspace">
            <TabsTrigger value="activity">Activity</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="activity">
            <Text>Recent activity</Text>
          </TabsContent>
          <TabsContent value="settings">
            <Text>Delivery settings</Text>
          </TabsContent>
        </Tabs>
        <Accordion type="single" collapsible>
          <AccordionItem value="retention">
            <AccordionHeader>
              <AccordionTrigger>Retention</AccordionTrigger>
            </AccordionHeader>
            <AccordionContent>
              <Text>Reports stay available for 30 days.</Text>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        <ToastViewport>
          <Toast
            tone="success"
            duration={Infinity}
            announcement="Settings loaded"
          >
            <ToastTitle>Settings loaded</ToastTitle>
            <ToastDescription>You can review delivery now.</ToastDescription>
            <ToastClose>Dismiss</ToastClose>
          </Toast>
        </ToastViewport>
      </Stack>
    </ToastProvider>
  );
}
```

Use native touch and accessibility navigation on Android and iOS. These components follow the app's native layout direction. Test VoiceOver and TalkBack with the screens that consume them, including custom colors and large system fonts.
