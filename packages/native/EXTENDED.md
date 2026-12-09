# Extended React Native components

Import these components from `@lucarix/native` and render them under `ThemeProvider`. They use the same tokens as the foundation components.

## Installation

The native slider uses the `@react-native-community/slider` peer. Install a compatible 5.x release at or above 5.2.1. React Native CLI consumers should rebuild the app after installation and run CocoaPods on iOS. The Expo SDK 58 version can be selected with `npx expo install @react-native-community/slider`.

`FileUpload` accepts a picker callback, so the app can select documents using its established Android/iOS file picker. The CLI playground uses `@react-native-documents/picker`. Expo apps can supply `expo-document-picker` through the same callback.

## Layout and navigation

| Component        | API                                                                                                                                                                                                                                                |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Grid`           | Use `columns` to fix the count or `minColumnWidth` in native layout units to size columns automatically. `gap` selects a theme spacing token. The grid reflows when its own width changes.                                                         |
| `Table`          | Pass `columns` with `key`, `label`, and optional `minWidth`. Each row supplies a stable `id` and `cells` keyed by column. Cells accept strings and numbers. `caption` and `emptyLabel` describe the table. Narrow layouts can scroll horizontally. |
| `Pagination`     | Pass `totalPages` with one-based `page` or `defaultPage` and `onPageChange`. `previousLabel`, `nextLabel`, and `getPageLabel` customize control names. The active page is exposed as selected.                                                     |
| `Stepper`        | Pass `steps` with `id`, `label`, optional `description`, and optional `disabled`. Set `currentStep` to an ID. `onStepChange` enables step selection.                                                                                               |
| `NavigationMenu` | Pass `items` with `id`, `label`, and optional `disabled`. Use `value` or `defaultValue` with `onValueChange` to drive screen navigation or in-place content. The selected item is exposed to accessibility services.                               |

```tsx
<Grid minColumnWidth={144} gap="lg"><Card><Text>Morning</Text></Card><Card><Text>Evening</Text></Card></Grid>
<Table caption="Scheduled reports" columns={[{ key: "report", label: "Report" }]}
  rows={[{ id: "weekly", cells: { report: "Weekly digest" } }]} />
<Pagination totalPages={8} page={page} onPageChange={setPage} />
<Stepper steps={[{ id: "review", label: "Review" }]} currentStep="review" />
<NavigationMenu items={[{ id: "reports", label: "Reports" }, { id: "files", label: "Files" }]}
  value={section} onValueChange={setSection} />
```

## Forms and dates

| Component     | API                                                                                                                                                                                                                                                                    |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Slider`      | Use `label`, `min`, `max`, `step`, `value` or `defaultValue`, `disabled`, and `onValueChange`. `step={0}` gives a continuous range. `onSlidingComplete` reports the final drag value. Set `direction="rtl"` to reverse the track.                                      |
| `SearchInput` | A themed `Input` with clear and refocus behavior. Supply `accessibilityLabel`, `value` or `defaultValue`, `onValueChange`, and an optional `clearLabel`. It accepts the native keyboard and submission props of `Input`.                                               |
| `FileUpload`  | Provide `pickFiles({ multiple })`, which resolves to `{ uri, name, mimeType?, size? }` records or `null` on cancellation. Use `value` or `defaultValue`, `onFilesChange`, `onError`, and `disabled`. Customize actions with `label`, `clearLabel`, and `errorMessage`. |
| `Calendar`    | Uses Gregorian `YYYY-MM-DD` date-only values. `value={null}` clears a controlled value. Supply `defaultValue`, `defaultMonth`, inclusive `min` and `max`, `locale`, `direction`, and `weekStartsOn`. Month button names can be localized independently.                |
| `DatePicker`  | Shows the calendar in a bottom sheet. Use the calendar’s date and range props along with `label`, `placeholder`, `closeLabel`, and `disabled`. Control presentation with `open`, `defaultOpen`, and `onOpenChange`.                                                    |

```tsx
<Slider label="Reports per page" min={2} max={6} defaultValue={3} />
<SearchInput accessibilityLabel="Find reports" onValueChange={setQuery} />
<FileUpload label="Attach reports" multiple pickFiles={pickReports} onFilesChange={setFiles} />
<Calendar defaultValue="2026-11-28" min="2026-11-01" weekStartsOn={1} />
<DatePicker label="Delivery date" value={date} onValueChange={setDate} />
```

The calendar keeps 44-unit day targets and allows horizontal scrolling when space is limited. Date values are independent of the device time zone. Keep returned document URIs only as long as the picker grants access. The app owns accepted types, preparation, and submission of files.

## Overlays

| Component     | API                                                                                                                                                                                                                                    |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Tooltip`     | Supply a `label` and short `message`. Tapping the trigger toggles the visible description, and the trigger exposes the message as its accessibility hint.                                                                              |
| `Popover`     | Supply a trigger `label`, optional `title`, optional `closeLabel`, and content as children. A measured trigger anchors the panel when opening from the button. Programmatic opening uses a centered panel until an anchor is measured. |
| `Dropdown`    | Extends the popover trigger and presentation props. Supply `items` with `value`, `label`, and optional `disabled`. The `onSelect` callback receives the chosen action, and selection dismisses the menu.                               |
| `Drawer`      | Compose `DrawerTrigger`, `DrawerContent`, and `DrawerClose`. `DrawerContent` takes a `label` and the logical `side` of `start` or `end`, with optional `direction`.                                                                    |
| `BottomSheet` | Compose `BottomSheetTrigger`, `BottomSheetContent`, and `BottomSheetClose`. `BottomSheetContent` takes a `label` and displays its content at the bottom of the modal window.                                                           |

```tsx
<Tooltip label="Date help" message="Choose the next day to deliver reports." />
<Popover label="Schedule details"><Text>Every Friday</Text></Popover>
<Dropdown label="Report actions" items={[{ value: "weekly", label: "Weekly reports" }]} onSelect={setFilter} />
<Drawer>
  <DrawerTrigger>Show summary</DrawerTrigger>
  <DrawerContent label="Delivery summary" side="end"><DrawerClose>Done</DrawerClose></DrawerContent>
</Drawer>
<BottomSheet>
  <BottomSheetTrigger>Review files</BottomSheetTrigger>
  <BottomSheetContent label="Attached files"><BottomSheetClose>Done</BottomSheetClose></BottomSheetContent>
</BottomSheet>
```

Overlays accept controlled or managed open state. The modal surfaces support explicit close actions, Android Back, and backdrop dismissal. Drawer and sheet consumers can set `dismissOnBackdropPress={false}` on their content. Keep overlay titles and dismiss actions discoverable for assistive technology users.
