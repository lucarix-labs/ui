# Foundation components

Use the components with React 18.2+ or React 19 and a matching React DOM version. From the LucarixUI workspace, run `npm install` and `npm run build`. For a published package, install `@lucarix/ui` with npm.

```tsx
import "@lucarix/ui/styles.css";
import { ThemeProvider } from "@lucarix/ui";

export function App({ children }: { children: React.ReactNode }) {
  return <ThemeProvider defaultMode="system">{children}</ThemeProvider>;
}
```

Import the stylesheet in your entry file, App Router root layout, or Pages Router `_app`. Components use the nearest `ThemeProvider` for light, dark, system, custom theme and density values. DOM components accept native attributes, refs, `className` and `style` where applicable. The examples with event handlers belong in Client Components in Next.js App Router.

## Labels, feedback and search

```tsx
"use client";
import "@lucarix/ui/styles.css";
import { Input, Select, Stack, Textarea, ThemeProvider } from "@lucarix/ui";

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

The inside label takes a separate line inside the border. It remains visible with an empty value, a placeholder or autofill. Use either the field's `label` prop or a separate label. The generated id connects the label, helper, error and counter. Existing `aria-describedby` references are preserved. Native HTML attributes and refs still reach the input.

- `Input`, `Textarea` and `SearchInput` accept `helperText`, `error`, `showCount`, `minLength`, `maxLength`, `validate`, `messages`, `reserveErrorSpace` and `onValueChange`. Reserve one line when a message could move the next tap target. Longer errors wrap.
- Set `type="email"` for a single address. Empty values are allowed unless `required`. Syntax checks allow a local domain. Verify ownership separately if needed. Custom `validate(value)` returns a string or undefined. Set `validateOn` to `"blur"` (default), `"change"` or `"manual"`. Manual mode lets a form own the messages. Use `<form noValidate>` if that form also owns submit validation.
- `Checkbox`, `Radio` and `Switch` accept `label` and `accentColor`. Use `onCheckedChange` to receive a boolean, or `onChange` for the DOM event. Prefer a theme preset to change every color state together. Check the contrast of any custom color.
- A picker accepts `value` or `defaultValue` and `onValueChange`. Clearing returns `null`. Use unique string values. Local search matches labels, values and optional keywords, ignoring case and accents. Override with `filterOption(option, query)`. A `Select` with `options` exposes a button ref and submits its value via a hidden input when named. Use a form rule to require a choice. Arrow keys navigate enabled results, Page Up and Page Down change pages, Enter selects and Escape closes. Keep `<option>` children for a regular HTML select, including `multiple` and native `required`.
- For remote pages, pass `options={[]}` or supply the initially selected option so its label is available before opening. `loadOptions({ query, page, pageSize, signal })` returns a promise for `{ options, total }`. The first page is 1. Report the filtered total. The loader owns filtering and paging. The default remote page size is 20. Pass the signal through to the request. Use `debounceMs` (default 250), `searchPlaceholder`, `emptyText`, `loadingText` and `loadErrorText` to tune the experience. The picker ignores stale responses and offers a retry on failure.

## Actions and form fields

| Component    | Props and behavior                                                                                                                                                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`     | `size="sm" \| "md" \| "lg"`, `variant="solid" \| "outline" \| "ghost"`, `tone="primary" \| "neutral" \| "danger"`, icons, and `loading`. Loading prevents activation and keeps the action name. Set `type="submit"` to submit a form. |
| `IconButton` | Inherits button sizes, variants, tones and loading. Give it an `icon` and an action `label`.                                                                                                                                          |
| `Input`      | Uses native input types, controlled or default values, form validity, and three sizes. Pair `aria-invalid` and `aria-describedby` with error copy.                                                                                    |
| `Textarea`   | Uses native textarea attributes and three sizes. Defaults to three visible rows and supports vertical resizing.                                                                                                                       |
| `Label`      | Associate it with a control through `htmlFor` or by nesting the control. Its optional `required` prop adds a visual marker. Set `required` on the input to enforce validity.                                                          |
| `Checkbox`   | A native binary checkbox. Accepts `checked` or `defaultChecked`, `name`, `value`, `disabled`, and three visual sizes.                                                                                                                 |
| `Radio`      | A native radio input. Group options with the same `name` and use a fieldset with a legend for the group label. Supports three sizes.                                                                                                  |
| `Switch`     | A native checkbox exposed with the switch role. Accepts controlled or default checked state and participates in form submission. Keep its label stable across states.                                                                 |
| `Select`     | With option children, uses native options and platform keyboard behavior. Accepts controlled or default values, `multiple`, three visual sizes, and an optional single-select placeholder.                                                                  |

```tsx
import {
  Button,
  Checkbox,
  IconButton,
  Input,
  Label,
  Radio,
  Select,
  Stack,
  Switch,
  Text,
  Textarea,
} from "@lucarix/ui";

export function PreferencesForm({
  settingsIcon,
}: {
  settingsIcon: React.ReactNode;
}) {
  return (
    <form onSubmit={(event) => event.preventDefault()}>
      <Stack>
        <Label htmlFor="email" required>
          Email
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          required
          aria-describedby="email-help"
        />
        <Text id="email-help" tone="muted" size="sm">
          Use your work email address.
        </Text>
        <Label htmlFor="note">Delivery instructions</Label>
        <Textarea id="note" name="note" />
        <Label>
          <Checkbox name="copy" /> Send me a copy
        </Label>
        <fieldset>
          <legend>Delivery frequency</legend>
          <Label>
            <Radio name="frequency" value="weekly" defaultChecked /> Weekly
          </Label>
          <Label>
            <Radio name="frequency" value="daily" /> Daily
          </Label>
        </fieldset>
        <Label>
          <Switch name="quiet" /> Quiet mode
        </Label>
        <Label htmlFor="region">Region</Label>
        <Select
          id="region"
          name="region"
          placeholder="Choose a region"
          required
        >
          <option value="chennai">Chennai</option>
          <option value="delhi">Delhi</option>
        </Select>
        <Stack direction="row" wrap>
          <Button type="submit">Save preferences</Button>
          <IconButton
            icon={settingsIcon}
            label="Open settings"
            variant="outline"
          />
        </Stack>
      </Stack>
    </form>
  );
}
```

## Layout, display and feedback

| Component   | Props and behavior                                                                                                                                             |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Container` | Centers content and applies inline padding. Choose `sm`, `md`, `lg`, `xl` from theme breakpoints or `fluid`.                                                   |
| `Stack`     | Arranges content in a row or column. Accepts a theme spacing key for `gap`, alignment, justification and wrapping.                                             |
| `Divider`   | Supports horizontal and vertical layouts. Set `decorative={false}` when the separator carries meaning.                                                         |
| `Card`      | A surface with `outlined` or `filled` treatment. Add a region role and accessible name when it forms a meaningful section.                                     |
| `Avatar`    | Uses `name` for its accessible label and initials. Accepts `src`, a custom `fallback`, three sizes, and `decorative` when the name appears beside it.          |
| `Badge`     | Presents visible text with a neutral, success, warning, danger or info tone. Available in `soft`, `solid` and `outline` variants. Always include a text label. |
| `Text`      | Renders a paragraph by default. Supports short semantic tags through `as`, token sizes and a muted tone.                                                       |
| `Heading`   | Uses `h2` by default. Set `as` for the document outline and `size` to adjust the visual scale independently.                                                   |
| `Spinner`   | Uses three sizes. Give it a `label` for a standalone status. A spinner without a label is decorative, which suits a button with its own name.                  |
| `Skeleton`  | A decorative loading placeholder with `rounded` and `circle` shapes. Give it a width or height through styles.                                                 |
| `Progress`  | Requires an accessible `label`, accepts `value`, `max`, and three sizes. Omit `value` for indeterminate work.                                                  |
| `Alert`     | Accepts a `heading`, a status `tone`, and optional `live="polite"` or `live="assertive"`. Use assertive announcements for urgent changes.                      |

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
} from "@lucarix/ui";

export function UploadStatus({
  progress,
  loading,
}: {
  progress: number;
  loading: boolean;
}) {
  return (
    <Container size="sm">
      <Card role="region" aria-label="Upload status">
        <Stack gap="lg">
          <Stack direction="row" align="center">
            <Avatar name="Asha Raman" decorative />
            <Heading as="h2">Asha Raman</Heading>
            <Badge tone="info">Import</Badge>
          </Stack>
          <Divider />
          {loading ? (
            <Stack>
              <Spinner label="Reading import file" />
              <Skeleton style={{ blockSize: 12, maxInlineSize: 240 }} />
            </Stack>
          ) : (
            <Stack>
              <Text tone="muted">Uploading records</Text>
              <Progress label="Records uploaded" value={progress} />
              {progress === 100 && (
                <Alert tone="success" live="polite">
                  Import complete.
                </Alert>
              )}
            </Stack>
          )}
        </Stack>
      </Card>
    </Container>
  );
}
```

Animations follow the provider's reduced-motion preference. Native form controls use the host browser's rendering, including the Select menu.

## Dialog

`Dialog` supports `open` with `onOpenChange` and uncontrolled `defaultOpen`. The default modal traps focus and closes with Escape, then returns focus to its trigger. Put a `DialogTitle` in every panel. Provide a description for a short summary, or pass `aria-describedby={undefined}` to the content if a summary would obscure the structure. The portal carries theme variables and writing direction. Pass `container` for a different portal mount point.

```tsx
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@lucarix/ui";

export function StorageDetails() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Storage details</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Storage details</DialogTitle>
        <DialogDescription>
          Your archive is stored in this workspace.
        </DialogDescription>
        <DialogClose asChild>
          <Button>Done</Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
```

## Tabs

Pair `TabsTrigger` and `TabsContent` with the same value. Give `TabsList` an accessible name. The root accepts controlled `value` and `onValueChange` or an uncontrolled `defaultValue`, plus orientation and keyboard activation mode. Set the provider's `dir="rtl"` or pass `dir` on the root for RTL arrow navigation.

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@lucarix/ui";

export function ActivityTabs() {
  return (
    <Tabs defaultValue="recent">
      <TabsList aria-label="Activity">
        <TabsTrigger value="recent">Recent</TabsTrigger>
        <TabsTrigger value="saved">Saved</TabsTrigger>
      </TabsList>
      <TabsContent value="recent">Recent activity appears here.</TabsContent>
      <TabsContent value="saved">Saved records appear here.</TabsContent>
    </Tabs>
  );
}
```

## Accordion

Choose `type="single"` or `type="multiple"`. Use `defaultValue` for internal state or `value` and `onValueChange` for controlled state. Put each trigger inside an `AccordionHeader`. Its default is a level-three heading, and `asChild` lets you supply a heading level appropriate for the page.

```tsx
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
} from "@lucarix/ui";

export function ExportOptions() {
  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="format">
        <AccordionHeader asChild>
          <h2>
            <AccordionTrigger>Export format</AccordionTrigger>
          </h2>
        </AccordionHeader>
        <AccordionContent>
          Downloads use CSV for spreadsheet compatibility.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
```

## Toast

Render one `ToastViewport` inside each `ToastProvider`, within the theme scope. A toast can use controlled or default open state, a status tone, and a custom duration. Use `ToastAction` with `altText` to describe the optional action to screen readers. Use `ToastClose` for dismissal. Put decisions that require a response in a dialog.

```tsx
import { useState } from "react";
import {
  Button,
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@lucarix/ui";

export function ArchivePreference() {
  const [archived, setArchived] = useState(false);
  const [notice, setNotice] = useState(false);
  return (
    <ToastProvider>
      <Button
        disabled={archived}
        onClick={() => {
          setArchived(true);
          setNotice(true);
        }}
      >
        Archive report
      </Button>
      <Toast open={notice} onOpenChange={setNotice} tone="success">
        <ToastTitle>Report archived</ToastTitle>
        <ToastDescription>Find it in the archive.</ToastDescription>
        <ToastAction
          altText="Undo archiving the report"
          onClick={() => setArchived(false)}
        >
          Undo
        </ToastAction>
        <ToastClose>Dismiss</ToastClose>
      </Toast>
      <ToastViewport label="Notifications ({hotkey})" />
    </ToastProvider>
  );
}
```

Each component exposes its props in TypeScript. Use a native label or accessible name for interactive controls, use the document's heading order, and recheck contrast when supplying custom colors.

## Advanced inputs and selection

```tsx
import { Stack, CurrencyInput, PhoneInput, PasswordInput, OtpInput, MultiSelect, DateRangePicker } from "@lucarix/ui";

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
import { PercentageInput, PhoneInput, MultiSelect } from "@lucarix/ui";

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
