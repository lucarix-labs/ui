import type { ComponentName } from "./catalog";

const field = {
  label: "Give the field a persistent visible name.",
  labelPlacement:
    "Use outside (default) or inside to reserve space above the value.",
  helperText: "Connect instructions to the field.",
  error: "Display a form or server error below the control.",
  accentColor: "Override the focus color for this field.",
};
const formattedBase = {
  ...field,
  onValueChange: "Read the string value on web and native.",
  validateOn: "Choose blur (default), change or manual for an external form.",
  required: "Reject empty and whitespace-only input.",
  validate: "Return a message for invalid text or undefined.",
  messages: "Override required, email, minLength and maxLength messages.",

  reserveErrorSpace:
    "Keep one line free for feedback so the next control stays in place.",
  showCount: "Show the length and optional limit.",
};
const passwordField = {
  ...formattedBase,
  minLength: "Set the minimum length of non-empty text.",
  maxLength: "Limit the number of characters.",
};
const textField = {
  ...passwordField,
  endAdornment:
    "Place trailing content over the end of the web input. Reserve space with padding.",
};

const formattedField = {
  ...formattedBase,
  invalidMessage: "Replace the built-in format message.",
};
const directory = {
  virtualized:
    "Render a window of rows. Enabled above 100 options per page by default.",
  optionHeight:
    "Virtual row height on web and minimum row height on mobile. Minimum 44.",
  previousLabel: "Rename the previous page action.",
  nextLabel: "Rename the next page action.",
  retryLabel: "Rename the retry action.",
  pageLabel: "Format (page, pages). The second argument is null for cursors.",
  loadOptions:
    "Receive query, page, pageSize, cursor and signal. Return options with total or nextCursor. Use null for the end.",
};
const choice = {
  label: "Associate a visible, tappable label with the choice.",
  accentColor: "Override the selected color.",
  onCheckedChange: "Receive a boolean without reading a DOM event.",
};
export const props: Record<ComponentName, Record<string, string>> = {
  Motion: {
    visible: "Show or hide mounted children. Hidden content keeps its space.",
    preset: "Choose fade (default), slide or scale.",
    duration: "Transition length in milliseconds. Defaults to 200.",
    distance:
      "Vertical slide offset, 16 by default. Negative values slide from above.",
    reducedMotion:
      "Skip transitions. The system preference always takes priority.",
  },
  PercentageInput: {
    ...formattedField,
    locale: "Localize the decimal separator and percent sign.",
    fractionDigits: "Decimal places to display and accept. Defaults to 2.",
    min: "Minimum percentage in points. Defaults to 0.",
    max: "Maximum percentage in points. Defaults to 100.",
    value: "Use a decimal string in points. 12.5 represents 12.5%.",
  },
  CurrencyInput: {
    ...formattedField,
    currency: "ISO currency code. Defaults to INR.",
    locale: "Display locale, en-IN by default.",
    fractionDigits: "Override the currency precision.",
    allowNegative: "Allow amounts below zero.",
  },
  PhoneInput: {
    country:
      "Two-letter country code for national dialing rules. Takes priority over callingCode. Valid numbers emit E.164 strings.",
    ...formattedField,
    callingCode:
      "Prefix local digits, for example +91. International + and 00 prefixes take priority.",
    minDigits:
      "Set the minimum total digit count including country code. The maximum is 15.",
  },
  PasswordInput: {
    ...passwordField,
    showLabel: "Label for the reveal action.",
    hideLabel: "Label for the conceal action.",
    autoComplete: "Choose current-password or new-password.",
  },
  OtpInput: {
    ...formattedField,
    length: "Accept 1–12 digits. Defaults to 6.",
    onComplete:
      "Receive a new, complete digit string. Verify codes on the server.",
  },
  MultiSelect: {
    ...directory,
    ...field,
    options:
      "Pass unique label and value pairs. A disabled choice stays locked.",
    value: "Control the ordered array of values.",
    onValueChange: "Receive one array including choices on other pages.",
    maxSelected: "Disable extra choices at this limit.",
    searchable: "Filter without losing choices.",
    pageSize: "Paginate the matches.",

    clearable: "Remove all unlocked choices.",
    doneLabel: "Rename the Done action.",
    removeLabel: "Provide a localized accessible name for each removal.",
  },
  DateRangePicker: {
    label: field.label,
    startLabel: "Name the start date.",
    endLabel: "Name the end date.",
    value: "Pass start and end as YYYY-MM-DD strings or null.",
    onValueChange: "Receive the range. A later start clears an earlier end.",
    min: "Earliest date, inclusive.",
    max: "Latest date, inclusive.",
    locale: "Localize the calendar.",
    clearable: "Offer a reset action.",
    startName: "Web form name for the start date.",
    endName: "Web form name for the end date.",
  },
  FormErrorSummary: {
    items:
      "Pass form.summary from useForm, or provide name, message and focus for each issue.",
    title: "Replace the heading. An empty summary renders nothing.",
  },
  Button: {
    variant: "Choose solid, outline or ghost.",
    loading: "Show a spinner and prevent duplicate clicks.",
  },
  IconButton: {
    label: "Required accessible action name.",
    icon: "Supply the icon as a React element.",
  },
  Input: {
    ...textField,
    type: "Email checks syntax and selects the email keyboard on native. Set required to reject blanks.",
    size: "Set the visual size to sm, md or lg.",
  },
  Textarea: {
    ...textField,
    rows: "Set the initial line count. Defaults to three.",
  },
  Checkbox: {
    ...choice,
    checked: "Control the checked state.",
    onChange: "Read the new value from event.currentTarget.checked.",
  },
  Radio: {
    ...choice,
    name: "Give related choices the same name.",
    value: "Identify the selected option.",
  },
  Switch: {
    ...choice,
    defaultChecked: "Set the initial on or off state.",
    onChange: "Read event.currentTarget.checked.",
  },
  Select: {
    ...directory,
    ...field,
    options:
      "Pass labelled values to enable the picker. Keep option children for a native HTML select.",
    searchable: "Filter by label, value or keywords in the picker.",
    searchPlaceholder: "Customize the search prompt.",
    pageSize: "Set options per page. Remote lists default to 20.",

    debounceMs: "Wait before sending a search request. Defaults to 250 ms.",
    filterOption: "Override local matching with (option, query) => boolean.",
    clearable: "Show a clear action that returns null.",
    onValueChange: "Receive the chosen value or null in picker mode.",
    emptyText: "Message when nothing matches.",
    loadingText: "Message during remote loading.",
    loadErrorText: "Message next to the retry action.",
    value: "Match the value of an option.",
    placeholder: "Set the prompt for a single selection.",
  },
  Label: {
    htmlFor: "Match the control’s id.",
    required: "Show a required marker. Set required on the field too.",
  },
  Card: {
    variant: "Choose outlined or filled.",
    children: "Render related content inside the surface.",
  },
  Avatar: {
    name: "Provide an accessible name and fallback initials.",
    src: "Use a photo URL when available.",
    decorative: "Hide the avatar beside an existing visible name.",
  },
  Badge: {
    tone: "Set a semantic color such as success or warning.",
    variant: "Choose soft, solid or outline.",
  },
  Text: {
    size: "Select a typography token.",
    tone: "Use muted for secondary text.",
  },
  Heading: {
    as: "Choose a semantic heading level.",
    size: "Set visual size independently of heading level.",
  },
  Stack: {
    gap: "Choose a spacing token.",
    direction: "Arrange children in a row or column.",
  },
  Container: {
    size: "Set a breakpoint for the maximum width.",
  },
  Divider: {
    decorative: "Set false to expose a semantic separator.",
  },
  Spinner: {
    label: "Name the operation in progress.",
    size: "Choose sm, md or lg.",
  },
  Skeleton: {
    style: "Reserve the dimensions of the loading content.",
  },
  Progress: {
    value: "Set progress. Omit it for an indeterminate task.",
    label: "Name the operation.",
  },
  Alert: {
    tone: "Choose a semantic status color.",
    heading: "Summarize the message.",
  },
  Dialog: {
    open: "Control visibility.",
    onOpenChange: "Receive the next open state, including Escape dismissal.",
  },
  Tabs: {
    defaultValue: "Choose a trigger and panel by their shared value.",
    orientation: "Set horizontal or vertical navigation.",
  },
  Accordion: {
    type: "Use single or multiple expanded panels.",
    collapsible: "Allow all panels to close in single mode.",
  },
  Toast: {
    open: "Control visibility within a ToastProvider.",
    duration: "Set the duration in milliseconds.",
  },
  Grid: {
    minColumnWidth: "Set a CSS length for responsive columns.",
    gap: "Choose the spacing between cells.",
  },
  Slider: {
    min: "Set the lowest permitted value.",
    onValueChange: "Receive the new numeric value.",
  },
  Tooltip: {
    delayDuration: "Adjust the delay before opening.",
    open: "Control tooltip visibility.",
  },
  Popover: {
    open: "Control visibility.",
    onOpenChange: "Handle changes from the trigger or outside interactions.",
  },
  Dropdown: {
    open: "Control the menu.",
    onOpenChange: "Handle open and close requests.",
  },
  Drawer: {
    open: "Control visibility.",
    onOpenChange: "Receive visibility changes. Set side on DrawerContent.",
  },
  BottomSheet: {
    open: "Control visibility.",
    onOpenChange: "Handle requests from the trigger or close button.",
  },
  Calendar: {
    defaultValue: "Set an initial date in YYYY-MM-DD format.",
    weekStartsOn: "Sunday is 0 and Monday is 1.",
    onValueChange: "Receive the chosen date.",
  },
  DatePicker: {
    label: "Name the picker.",
    name: "Identify the date in form submissions.",
  },
  Table: {
    scrollLabel: "Name the scrollable region for keyboard users.",
  },
  Pagination: {
    totalPages: "Set the number of pages.",
    page: "Use a one-based page number.",
    onPageChange: "Receive the requested page.",
  },
  Stepper: {
    steps: "Supply stable ids and visible labels.",
    currentStep: "Match the active step id.",
  },
  FileUpload: {
    accept: "List permitted extensions or MIME types.",
    onFilesChange: "Receive accepted files without uploading them.",
  },
  NavigationMenu: {
    defaultValue: "Choose the initial item by value.",
    orientation: "Set the navigation axis.",
  },
  SearchInput: {
    ...field,
    validateOn: textField.validateOn,
    validate: textField.validate,
    showCount: textField.showCount,
    value: "Set the current query.",
    onValueChange: "Receive typed and cleared values.",
    clearLabel: "Name the clear button.",
  },
  DataGrid: {
    rows: "Supply row objects.",
    columns: "Provide id, label and value accessor per column.",
    getRowId: "Return a stable string id.",
    selectable: "Enable row checkboxes.",
  },
  CommandPalette: {
    commands: "Supply searchable commands with ids and labels.",
    onSelect: "Receive the selected command id.",
  },
  TreeView: {
    nodes: "Provide a nested list with unique ids.",
    label: "Name the tree.",
  },
  VirtualList: {
    items: "Supply the full item list.",
    rowHeight: "Set a fixed row height in pixels.",
    height: "Set the visible height in pixels.",
  },
  DragAndDrop: {
    targets: "Define labeled destinations.",
    items: "Set each item’s targetId.",
    onMove: "Update the order and destination.",
  },
  KanbanBoard: {
    columns: "Specify workflow stages.",
    cards: "Assign each card a columnId.",
    onMove: "Receive the card id, destination and optional next card id.",
  },
  Carousel: {
    slides: "Provide a label, content and id for every slide.",
    loop: "Allow navigation past the first and last slides.",
  },
  ImageGallery: {
    images: "Supply image URLs, ids and alternative text.",
    label: "Name the gallery.",
  },
  SplitPane: {
    primary: "Set the first pane’s content.",
    secondary: "Set the other pane’s content.",
    defaultPosition: "Set the initial divider percentage.",
  },
  ResizablePanel: {
    minSize: "Set the smallest size in pixels.",
    maxSize: "Set the largest size in pixels.",
  },
  PricingCard: {
    plan: "Supply a plan id, name, price and features.",
    onSelect: "Handle a plan selection.",
  },
  PricingTable: {
    plans: "List the available plans.",
    selectedId: "Mark the current plan.",
  },
  FeatureComparison: {
    columns: "Define the plans.",
    features: "Provide each feature’s values by plan id.",
  },
  SubscriptionCard: {
    plan: "Display the current plan name.",
    status: "Describe its state.",
    renewal: "Provide a dateTime and visible date label.",
  },
  ActivityFeed: {
    entries: "Pass activities in display order.",
    emptyLabel: "Explain when there is no activity.",
  },
  NotificationCenter: {
    notifications: "Set entries with optional read state.",
    onRead: "Receive the id of the notice to mark read.",
  },
  AppBar: {
    title: "Name the screen.",
    trailing: "Add a native action after the title.",
  },
  SafeArea: {
    insets: "Pass the four device inset measurements.",
    edges: "Select which edges to pad.",
  },
  KeyboardAwareContainer: {
    behavior: "Set how the viewport responds to the keyboard.",
    keyboardVerticalOffset: "Account for persistent headers.",
  },
  ListItem: {
    title: "Supply the main text.",
    onPress: "Make the row actionable.",
  },
  SwipeableRow: {
    action: "Provide a label and onPress callback.",
    direction: "Choose the layout direction.",
  },
  PullToRefresh: {
    refreshing: "Keep true while loading.",
    onRefresh: "Handle the refresh gesture.",
  },
  ActionSheet: {
    items: "Provide available actions by id.",
    onSelect: "Handle the chosen id.",
  },
  LineChart: {
    data: "Provide labels and values keyed by series.",
    series: "Define each series key and display label.",
    direction: "Mirror the category axis for RTL layouts.",
  },
  AreaChart: {
    data: "Provide labels and values keyed by series.",
    series: "Define each series key and display label.",
    direction: "Mirror the category axis for RTL layouts.",
  },
  BarChart: {
    data: "Provide labels and values keyed by series.",
    series: "Define each series key and display label.",
    direction: "Mirror the category axis for RTL layouts.",
  },
  PieChart: {
    data: "Supply a label and positive value for each slice.",
    showLegend: "Display the labels and quantities below the chart.",
  },
  DonutChart: {
    data: "Supply a label and positive value for each slice.",
    showLegend: "Display the labels and quantities below the chart.",
  },
  Sparkline: {
    values: "Pass numbers or null gaps.",
    color: "Override the line color.",
  },
};
