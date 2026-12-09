# Extended web components

Import components from `@lucarix/ui` and load `@lucarix/ui/styles.css` once. Wrap the app in `ThemeProvider` to supply scoped colors, spacing, type and writing direction. In Next.js, put examples that use state or event handlers in a Client Component.

## Layout, data, and navigation

| Component        | API                                                                                                                                                                                                                                                                                                             |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Grid`           | Use `columns` for a fixed count or `minColumnWidth` for automatic columns. `gap` uses a spacing token. `className`, `style`, and native `div` attributes go on the grid.                                                                                                                                        |
| `Table`          | Compose with `caption`, `thead`, `tbody`, `tfoot`, `tr`, `th`, and `td`. `scrollLabel` names the optional keyboard-focusable scroll region. `wrapperClassName` styles that wrapper.                                                                                                                             |
| `Pagination`     | Uses one-based page numbers. Pass `totalPages` and either `defaultPage` or `page` with `onPageChange`. `previousLabel`, `nextLabel`, and `getPageLabel` support localization. The current button uses `aria-current="page"`.                                                                                    |
| `Stepper`        | Pass `steps` with stable `id` and `label` values and set `currentStep` to an ID. A step can have `description` or `disabled`. Use `onStepChange` to make steps actionable.                                                                                                                                      |
| `NavigationMenu` | Compose `NavigationMenuList`, `NavigationMenuItem`, `NavigationMenuLink`, and optional `NavigationMenuTrigger` and `NavigationMenuContent`. Label the navigation landmark. The root accepts controlled `value` and `onValueChange`, `defaultValue`, `orientation`, and `dir`. Use `active` on the current link. |

```tsx
<Grid minColumnWidth="16rem" gap="lg">
  <Table scrollLabel="Scrollable reports">
    <caption>Reports</caption>
    <tbody><tr><th scope="row">Activity</th><td>Weekly</td></tr></tbody>
  </Table>
  <Stepper currentStep="setup" steps={[{ id: "setup", label: "Setup" }]} />
</Grid>
<Pagination aria-label="Report pages" totalPages={8} defaultPage={2} />
<NavigationMenu aria-label="Reports">
  <NavigationMenuList>
    <NavigationMenuItem>
      <NavigationMenuLink href="/reports" active>Reports</NavigationMenuLink>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>
```

`Table` and `Pagination` render the rows and page controls supplied by the app. The app owns fetching, filtering, sorting, and slicing its rows.

## Forms and dates

| Component     | API                                                                                                                                                                                                                                                                                                                                     |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Slider`      | A native single-value range input. Use `min`, `max`, `step`, `value` or `defaultValue`, `name`, and `disabled`. `onValueChange` emits a number, and the native React `onChange` is also available.                                                                                                                                      |
| `SearchInput` | A labelled search input with a clear button. Use `value` or `defaultValue`, `onValueChange`, and `clearLabel` for the clear action. Other than the specialized value props, it uses the same styling and native attributes as `Input`.                                                                                                  |
| `FileUpload`  | A native file picker and drop target. Use `accept`, `multiple`, `name`, `required`, and `disabled` on the actual input. `onFilesChange` and `onFilesRejected` report the selected and rejected `File` objects. `dropHint` customizes drop instructions. Matches extensions and exact or wildcard MIME types.                            |
| `Calendar`    | Uses Gregorian `YYYY-MM-DD` date-only values. `value={null}` clears the controlled selection. `defaultValue` supplies the initial selection, `defaultMonth` supplies the initial view when empty, and `min` and `max` are inclusive. `locale`, `weekStartsOn`, `previousMonthLabel`, and `nextMonthLabel` customize display and labels. |
| `DatePicker`  | Composes `Calendar` in a modal popover. `label`, `placeholder`, and `disabled` apply to its trigger. `name` serializes the selected date as a hidden field. Use `value` with `onValueChange` or `defaultValue`.                                                                                                                         |

```tsx
<Slider aria-label="Reports per page" min={2} max={6} defaultValue={3} />
<SearchInput aria-label="Find reports" onValueChange={setQuery} />
<FileUpload aria-label="Report attachments" accept=".txt,.csv" multiple onFilesChange={setFiles} />
<Calendar defaultValue="2026-11-28" min="2026-11-01" weekStartsOn={1} />
<DatePicker label="Delivery date" name="deliveryDate" value={date} onValueChange={setDate} />
```

Use a visible label for each input. Calendar supports arrows, Home and End, Page Up and Page Down, Shift with those page keys to change year, and Enter or Space to select. File selection stays in the browser until the app submits it. Validate files on the server when implementing an actual upload. Apply your app’s validation for required dates when using `DatePicker`.

Provide `defaultMonth` or a selected date to prerender a calendar grid. With no initial date, the grid uses the visitor’s current month after hydration. The current-day indicator uses the visitor’s local date.

## Overlays

| Component     | API                                                                                                                                                                                    |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Tooltip`     | Wrap related tooltips in `TooltipProvider`. Compose `TooltipTrigger` and `TooltipContent`. Use a short description alongside a separately labelled trigger.                            |
| `Popover`     | Compose `PopoverTrigger`, `PopoverContent` and `PopoverClose`. Label the content when it needs a dialog name. The root supports managed or controlled open state and `modal` behavior. |
| `Dropdown`    | Compose `DropdownTrigger`, `DropdownContent`, and `DropdownItem`, with optional `DropdownGroup` and `DropdownSeparator`. Handle commands with `onSelect`. Items can be disabled.       |
| `Drawer`      | Compose `DrawerTrigger`, `DrawerContent`, `DrawerTitle`, `DrawerDescription`, and `DrawerClose`. `side` is `start` or `end` and follows writing direction.                             |
| `BottomSheet` | Compose `BottomSheetTrigger`, `BottomSheetContent`, `BottomSheetTitle`, `BottomSheetDescription`, and `BottomSheetClose` for a bottom-aligned modal.                                   |

Tooltip, Popover, and Dropdown content support a custom portal `container` and positioning props such as `side`, `align`, and `sideOffset` where exposed by the primitive. Modal surfaces support Escape, focus containment and return, and a labelled close action. In both sheet components the app controls the task and confirmation behavior. Use `asChild` on a trigger or close primitive when composing with a Lucarix button.

```tsx
<TooltipProvider>
  <Tooltip><TooltipTrigger>Help</TooltipTrigger><TooltipContent>Pick a date.</TooltipContent></Tooltip>
</TooltipProvider>
<Popover>
  <PopoverTrigger>Details</PopoverTrigger>
  <PopoverContent aria-label="Details"><PopoverClose>Done</PopoverClose></PopoverContent>
</Popover>
<Dropdown>
  <DropdownTrigger>Actions</DropdownTrigger>
  <DropdownContent><DropdownItem onSelect={downloadReport}>Download report</DropdownItem></DropdownContent>
</Dropdown>
<Drawer>
  <DrawerTrigger>Details</DrawerTrigger>
  <DrawerContent><DrawerTitle>Details</DrawerTitle><DrawerDescription>Review your selection.</DrawerDescription><DrawerClose>Done</DrawerClose></DrawerContent>
</Drawer>
<BottomSheet>
  <BottomSheetTrigger>Review files</BottomSheetTrigger>
  <BottomSheetContent><BottomSheetTitle>Attachments</BottomSheetTitle><BottomSheetDescription>Review the selected files.</BottomSheetDescription><BottomSheetClose>Done</BottomSheetClose></BottomSheetContent>
</BottomSheet>
```
