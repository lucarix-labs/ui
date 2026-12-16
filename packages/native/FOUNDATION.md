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

## Labels, feedback and search

```tsx
import { Input, Select, Stack, Textarea, ThemeProvider } from "@lucarix/native";

const cities = [
  { value: "maa", label: "Chennai", keywords: ["Madras"] },
  { value: "blr", label: "Bengaluru", keywords: ["Bangalore"] },
  { value: "bom", label: "Mumbai" },
  { value: "sin", label: "Singapore" },
];

export function Profile() {
  return (
    <ThemeProvider preset="lucarix">
      <Stack gap="lg">
        <Input
          label="Email"
          labelPlacement="inside"
          type="email"
          required
          reserveErrorSpace
          messages={{ email: "Use name@example.com." }}
        />
        <Select
          label="Office"
          labelPlacement="outside"
          options={cities}
          searchable
          pageSize={3}
          clearable
        />
        <Textarea label="Notes" maxLength={180} showCount />
      </Stack>
    </ThemeProvider>
  );
}
```

The inside label takes a separate line inside the border. It remains visible with an empty value, a placeholder or autofill. Use either the field's `label` prop or a separate label. The label names the text input for accessibility. The error is included in the hint. Android exposes live error updates. Email sets the keyboard, capitalization and correction defaults. Explicit TextInput settings take precedence.

- `Input`, `Textarea` and `SearchInput` accept `helperText`, `error`, `showCount`, `minLength`, `maxLength`, `validate`, `messages`, `reserveErrorSpace` and `onValueChange`. Reserve one line when a message could move the next tap target. Longer errors wrap.
- Set `type="email"` for a single address. Empty values are allowed unless `required`. Syntax checks allow a local domain. Verify ownership separately if needed. Custom `validate(value)` returns a string or undefined. Set `validateOn` to `"blur"` (default), `"change"` or `"manual"`. Manual mode lets a form own the messages. Use `invalid` to style an error without adding a second message.
- `Checkbox`, `Radio` and `Switch` accept `label` and `accentColor`. Use `onCheckedChange` for checkbox and radio. `Switch` follows the native `value` and `onValueChange` convention. Prefer a theme preset to change every color state together. Check the contrast of any custom color.
- A picker accepts `value` or `defaultValue` and `onValueChange`. Clearing returns `null`. Use unique string values. Local search matches labels, values and optional keywords, ignoring case and accents. Override with `filterOption(option, query)`. Pass `labelPlacement` explicitly to display the label on the trigger. Omitting it preserves the existing accessibility name and modal heading. Use Android Back or Cancel to dismiss.
- For remote pages, pass `options={[]}` or supply the initially selected option so its label is available before opening. `loadOptions({ query, page, pageSize, signal })` returns a promise for `{ options, total }`. The first page is 1. Report the filtered total. The loader owns filtering and paging. The default remote page size is 20. Pass the signal through to the request. Use `debounceMs` (default 250), `searchPlaceholder`, `emptyText`, `loadingText` and `loadErrorText` to tune the experience. The picker ignores stale responses and offers a retry on failure.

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

## Advanced inputs and selection

```tsx
import { Stack, CurrencyInput, PhoneInput, PasswordInput, OtpInput, MultiSelect, DateRangePicker } from "@lucarix/native";

export function ProjectFields() {
  const teams = ["Design", "Engineering", "Sales"].map(label => ({ label, value: label }));
  return (
    <Stack gap="md">
      <CurrencyInput label="Budget" defaultValue="12500.50" currency="INR" locale="en-IN" />
      <PhoneInput label="Phone" callingCode="+91" labelPlacement="inside" />
      <PasswordInput label="Create password" autoComplete="new-password" minLength={12} />
      <OtpInput label="Verification code" length={6} />
      <MultiSelect label="Teams" options={teams} searchable pageSize={2} maxSelected={2} clearable />
      <DateRangePicker label="Project dates" clearable />
    </Stack>
  );
}
```

Keep money and verification codes as strings. An amount uses a dot for the decimal point in the model and local separators on screen. Phone checks cover international syntax and length. A pasted verification code keeps its initial zero. The application must verify submitted data and codes.

The multi-select keeps an ordered array of values across searches and pages. Disabled items stay locked. Date ranges use `{ start, end }` with YYYY-MM-DD strings or null. A start moved beyond the end automatically clears the old end.

For a stepped form, pass `form.summary` to `FormErrorSummary` and use the form package's `bindInput` and `bindMultiSelect`. Form rules own validation on bound inputs.

## Percentages, phone regions and large lists

Inside a ThemeProvider, use the same field props on both platforms.

```tsx
import { PercentageInput, PhoneInput, MultiSelect } from "@lucarix/native";

export function OrderFields() {
  return (
    <>
      <PercentageInput label="Discount" defaultValue="12.5" fractionDigits={1} min={0} max={50} />
      <PhoneInput label="Contact" country="GB" placeholder="020 7946 0018" />
      <MultiSelect label="Teams" searchable virtualized optionHeight={52}
        options={Array.from({ length: 500 }, (_, i) => ({
          value: String(i), label: "Team " + (i + 1)
        }))} />
    </>
  );
}
```

Percentage values are decimal strings in points. Set `locale` to localize the percent sign and decimal separator. The default range is 0 to 100. A two-letter `country` uses national dialing rules and takes precedence over `callingCode`. Valid numbers emit international E.164 strings. Validation cannot verify ownership.

Select and MultiSelect window pages above 100 rows automatically. Use `virtualized={false}` for a full list. For cursor pagination, use `options={[]}` and supply `loadOptions` with a function that accepts query, cursor, pageSize and signal. Return options and nextCursor. A null cursor starts the search and a null nextCursor marks the last page.
