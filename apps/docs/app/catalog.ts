const foundationComponents = [
  [
    "Motion",
    "Interactions",
    "Fade, slide or scale content while respecting reduced motion preferences.",
  ],
  [
    "PercentageInput",
    "Forms",
    "Edit percentage points with a localized percent sign, limits and decimal precision.",
  ],
  [
    "CurrencyInput",
    "Forms",
    "Keep exact decimal strings and display local currency when focus leaves the field.",
  ],
  [
    "PhoneInput",
    "Forms",
    "Validate local numbers for a country and accept international numbers.",
  ],
  [
    "PasswordInput",
    "Forms",
    "Offer an accessible show and hide control, with configurable length checks.",
  ],
  [
    "OtpInput",
    "Forms",
    "Accept pasted codes and one-time-code autofill without dropping leading zeros.",
  ],
  [
    "MultiSelect",
    "Forms",
    "Search and select across pages, then remove individual choices.",
  ],
  [
    "DateRangePicker",
    "Forms",
    "Choose two calendar dates with an end date on or after the start.",
  ],
  [
    "FormErrorSummary",
    "Forms",
    "List visible errors and move focus to the relevant input, even on another step.",
  ],

  [
    "Button",
    "Actions",
    "Trigger an action with an accessible name. Use loading to block repeated activation.",
  ],
  [
    "IconButton",
    "Actions",
    "Give icon-only actions a label that describes what pressing them does.",
  ],
  [
    "Input",
    "Forms",
    "Place the label inside or above the field and validate an email as people type or leave the field.",
  ],
  [
    "Textarea",
    "Forms",
    "Use a labelled multi-line field where the user needs to enter longer content.",
  ],
  ["Checkbox", "Forms", "Use an independently selectable, labelled option."],
  [
    "Radio",
    "Forms",
    "Give mutually exclusive choices a shared name and group them with a labelled fieldset.",
  ],
  [
    "Switch",
    "Forms",
    "Keep the accessible label stable when the switch changes state.",
  ],
  [
    "Select",
    "Forms",
    "Use HTML options or a searchable picker with local or remote pages.",
  ],
  [
    "Label",
    "Forms",
    "Bind text to the target control. Set required on the control for native validation.",
  ],
  [
    "Card",
    "Display",
    "Group related content on a themed surface. Give regions a name when they need landmark semantics.",
  ],
  [
    "Avatar",
    "Display",
    "Show an image or fallback initials. Mark it decorative beside the same visible name.",
  ],
  [
    "Badge",
    "Display",
    "Use a visible status label along with its semantic tone.",
  ],
  [
    "Text",
    "Typography",
    "Choose a semantic tag and token size. Use muted text for secondary content.",
  ],
  [
    "Heading",
    "Typography",
    "Set heading level from the document outline and choose a size separately.",
  ],
  [
    "Stack",
    "Layout",
    "Arrange content with theme spacing, alignment and wrapping.",
  ],
  [
    "Container",
    "Layout",
    "Center content and constrain its width using a theme breakpoint.",
  ],
  [
    "Divider",
    "Layout",
    "Use a semantic separator only when the separation carries meaning.",
  ],
  [
    "Spinner",
    "Feedback",
    "Supply a label for a standalone loading status. Inside a labelled button, it can be decorative.",
  ],
  [
    "Skeleton",
    "Feedback",
    "Reserve space for incoming content and provide a separate accessible loading message.",
  ],
  [
    "Progress",
    "Feedback",
    "Name the process being measured. Omit value for indeterminate work.",
  ],
  [
    "Alert",
    "Feedback",
    "Describe the issue and its recovery. Reserve assertive announcements for urgent changes.",
  ],
  [
    "Dialog",
    "Interactions",
    "Provide a title and a reachable close action. Escape closes the modal and returns focus.",
  ],
  [
    "Tabs",
    "Interactions",
    "Label the tab list and pair triggers and panels by value. Arrow keys navigate between tabs.",
  ],
  [
    "Accordion",
    "Interactions",
    "Place each trigger inside a heading and use items with distinct values.",
  ],
  [
    "Toast",
    "Interactions",
    "Use temporary notices for updates that do not require a decision. Provide visible dismiss and action labels.",
  ],
] as const;

export const extendedComponents = [
  ["Grid", "Layout", "Arrange cards in responsive columns with themed gaps."],
  [
    "Slider",
    "Forms",
    "Provide a labelled numeric range and keep the selected value visible when it matters.",
  ],
  [
    "Tooltip",
    "Interactions",
    "Provide a short description on focus and hover. Keep essential information in visible text.",
  ],
  [
    "Popover",
    "Interactions",
    "Open contextual content while keeping the trigger in reach.",
  ],
  [
    "Dropdown",
    "Interactions",
    "Use an action menu for commands and label the trigger with its purpose.",
  ],
  [
    "Drawer",
    "Interactions",
    "Open a modal from the logical start or end edge. Include a title and a close action.",
  ],
  [
    "BottomSheet",
    "Interactions",
    "Present a short modal task at the bottom edge of the viewport.",
  ],
  [
    "Calendar",
    "Forms",
    "Select a date in a keyboard-operable monthly grid using date-only values.",
  ],
  [
    "DatePicker",
    "Forms",
    "Open a calendar from a button and submit the selected date as YYYY-MM-DD.",
  ],
  [
    "Table",
    "Display",
    "Use a caption and scoped row and column headers to identify table data.",
  ],
  [
    "Pagination",
    "Navigation",
    "Expose the current page and provide previous and next controls for a bounded set of pages.",
  ],
  [
    "Stepper",
    "Navigation",
    "Identify the current step in an ordered workflow and optionally let people revisit steps.",
  ],
  [
    "FileUpload",
    "Forms",
    "Offer a labelled picker and drag-and-drop target for accepted files.",
  ],
  [
    "NavigationMenu",
    "Navigation",
    "Expose page links and expandable groups in a navigation landmark.",
  ],
  [
    "SearchInput",
    "Forms",
    "Label the search field and let people clear it without losing keyboard focus.",
  ],
] as const;

export const advancedComponents = [
  [
    "DataGrid",
    "Data",
    "Sort and select rows in a paginated HTML table. Give each row a stable identifier.",
  ],
  [
    "CommandPalette",
    "Interactions",
    "Filter commands, move through results with the arrow keys, and press Enter to run one.",
  ],
  [
    "TreeView",
    "Navigation",
    "Explore nested items with the arrow keys. Press Enter or Space to select the focused item.",
  ],
  [
    "VirtualList",
    "Data",
    "Keep only visible and overscanned rows mounted. Supply row and viewport heights in pixels.",
  ],
  [
    "DragAndDrop",
    "Interactions",
    "Drag items between labelled targets or choose a destination from the item’s select control.",
  ],
  [
    "KanbanBoard",
    "Interactions",
    "Organize cards in columns. Store card positions in your app and update them in onMove.",
  ],
  [
    "Carousel",
    "Media",
    "Browse labelled slides with buttons or the arrow keys. Navigation advances on user input.",
  ],
  [
    "ImageGallery",
    "Media",
    "Open full-size images in a dialog. Provide descriptive alternative text for each photograph.",
  ],
  [
    "SplitPane",
    "Layout",
    "Resize a pair of panes by dragging or using the divider’s arrow keys, Home and End.",
  ],
  [
    "ResizablePanel",
    "Layout",
    "Adjust the size of a standalone panel in pixels. Choose horizontal or vertical resizing.",
  ],
  [
    "PricingCard",
    "SaaS",
    "Display a plan’s price, features, and selection action.",
  ],
  [
    "PricingTable",
    "SaaS",
    "Show plans side by side and identify the active subscription.",
  ],
  [
    "FeatureComparison",
    "SaaS",
    "Compare text values and feature availability in a table with row and column headers.",
  ],
  [
    "SubscriptionCard",
    "SaaS",
    "Show the current plan, status, renewal date, and an optional management action.",
  ],
  [
    "ActivityFeed",
    "SaaS",
    "Display activity entries in the order supplied by the application.",
  ],
  [
    "NotificationCenter",
    "SaaS",
    "Review notifications in a popover and mark individual or all entries as read.",
  ],
] as const;

export const webComponents = [
  ...foundationComponents,
  ...extendedComponents,
  ...advancedComponents,
] as const;

export function slugify(name: string) {
  return name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
}

export const nativeComponents = [
  [
    "AppBar",
    "Navigation",
    "Place a title, subtitle and actions at the top of a native screen.",
  ],
  [
    "SafeArea",
    "Layout",
    "Apply device insets to selected edges of the screen.",
  ],
  [
    "KeyboardAwareContainer",
    "Layout",
    "Keep form controls within reach when the keyboard opens.",
  ],
  [
    "ListItem",
    "Display",
    "Display an accessible row with a title and optional action.",
  ],
  [
    "SwipeableRow",
    "Interactions",
    "Reveal a row action by swiping or using its action button.",
  ],
  [
    "PullToRefresh",
    "Interactions",
    "Refresh a scrolling list and display its progress.",
  ],
  [
    "ActionSheet",
    "Interactions",
    "Offer a list of actions in a dismissible bottom sheet.",
  ],
] as const;

export const charts = [
  ["LineChart", "Charts", "Compare a series of values over time."],
  ["AreaChart", "Charts", "Shade the region between a line and its baseline."],
  ["BarChart", "Charts", "Compare values across categories with grouped bars."],
  ["PieChart", "Charts", "Show the contribution of each category to a total."],
  [
    "DonutChart",
    "Charts",
    "Compare proportions with space for a central label.",
  ],
  ["Sparkline", "Charts", "Show a compact trend inside a small space."],
] as const;

export const components = [
  ...webComponents,
  ...nativeComponents,
  ...charts,
] as const;
export type ComponentName = (typeof components)[number][0];
export type NativeName = (typeof nativeComponents)[number][0];

export function platformFor(name: ComponentName) {
  if (nativeComponents.some(([n]) => n === name)) return "native";
  return advancedComponents.some(([n]) => n === name) ? "web" : "both";
}
