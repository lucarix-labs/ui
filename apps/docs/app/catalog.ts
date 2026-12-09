const foundationComponents = [
  [
    "Button",
    "Actions",
    "Trigger an action with an accessible name. Use loading to block repeated activation.",
    "<Button loading={saving}>Save preferences</Button>",
  ],
  [
    "IconButton",
    "Actions",
    "Give icon-only actions a label that describes what pressing them does.",
    '<IconButton label="Refresh preview" icon={refreshIcon} />',
  ],
  [
    "Input",
    "Forms",
    "Associate a label and connect instructions or validation feedback with aria-describedby.",
    '<Input id="email" type="email" aria-describedby="email-help" />',
  ],
  [
    "Textarea",
    "Forms",
    "Use a labelled multi-line field where the user needs to enter longer content.",
    '<Textarea id="note" rows={3} />',
  ],
  [
    "Checkbox",
    "Forms",
    "Use an independently selectable, labelled option.",
    "<Label><Checkbox /> Send me a copy</Label>",
  ],
  [
    "Radio",
    "Forms",
    "Give mutually exclusive choices a shared name and group them with a labelled fieldset.",
    '<Label><Radio name="frequency" value="weekly" /> Weekly</Label>',
  ],
  [
    "Switch",
    "Forms",
    "Keep the accessible label stable when the switch changes state.",
    "<Label><Switch /> Enable quiet hours</Label>",
  ],
  [
    "Select",
    "Forms",
    "Use a labelled native option list. Platform rendering supplies the menu and keyboard interaction.",
    '<Select aria-label="Region"><option>India</option></Select>',
  ],
  [
    "Label",
    "Forms",
    "Bind text to the target control. Set required on the control for native validation.",
    '<Label htmlFor="email" required>Work email</Label>',
  ],
  [
    "Card",
    "Display",
    "Group related content on a themed surface. Give regions a name when they need landmark semantics.",
    '<Card variant="filled"><Text>Workspace details</Text></Card>',
  ],
  [
    "Avatar",
    "Display",
    "Show an image or fallback initials. Mark it decorative beside the same visible name.",
    '<Avatar name="Asha Raman" decorative />',
  ],
  [
    "Badge",
    "Display",
    "Use a visible status label along with its semantic tone.",
    '<Badge tone="success">Active</Badge>',
  ],
  [
    "Text",
    "Typography",
    "Choose a semantic tag and token size. Use muted text for secondary content.",
    '<Text size="sm" tone="muted">Last saved today</Text>',
  ],
  [
    "Heading",
    "Typography",
    "Set heading level from the document outline and choose a size separately.",
    '<Heading as="h2">Delivery preferences</Heading>',
  ],
  [
    "Stack",
    "Layout",
    "Arrange content with theme spacing, alignment and wrapping.",
    '<Stack direction="row" gap="sm" wrap>{children}</Stack>',
  ],
  [
    "Container",
    "Layout",
    "Center content and constrain its width using a theme breakpoint.",
    '<Container size="md">{children}</Container>',
  ],
  [
    "Divider",
    "Layout",
    "Use a semantic separator only when the separation carries meaning.",
    "<Divider decorative={false} />",
  ],
  [
    "Spinner",
    "Feedback",
    "Supply a label for a standalone loading status. Inside a labelled button, it can be decorative.",
    '<Spinner label="Loading preferences" />',
  ],
  [
    "Skeleton",
    "Feedback",
    "Reserve space for incoming content and provide a separate accessible loading message.",
    "<Skeleton style={{ maxInlineSize: 180 }} />",
  ],
  [
    "Progress",
    "Feedback",
    "Name the process being measured. Omit value for indeterminate work.",
    '<Progress label="Upload" value={75} />',
  ],
  [
    "Alert",
    "Feedback",
    "Describe the issue and its recovery. Reserve assertive announcements for urgent changes.",
    '<Alert tone="warning" heading="Review delivery">Choose a recipient.</Alert>',
  ],
  [
    "Dialog",
    "Interactions",
    "Provide a title and a reachable close action. Escape closes the modal and returns focus.",
    "<Dialog><DialogTrigger>Review</DialogTrigger><DialogContent><DialogTitle>Review settings</DialogTitle><DialogClose>Done</DialogClose></DialogContent></Dialog>",
  ],
  [
    "Tabs",
    "Interactions",
    "Label the tab list and pair triggers and panels by value. Arrow keys navigate between tabs.",
    '<Tabs defaultValue="general"><TabsList aria-label="Settings"><TabsTrigger value="general">General</TabsTrigger></TabsList><TabsContent value="general">General settings</TabsContent></Tabs>',
  ],
  [
    "Accordion",
    "Interactions",
    "Place each trigger inside a heading and use items with distinct values.",
    '<Accordion type="single" collapsible><AccordionItem value="delivery"><AccordionHeader><AccordionTrigger>Delivery</AccordionTrigger></AccordionHeader><AccordionContent>Every Friday</AccordionContent></AccordionItem></Accordion>',
  ],
  [
    "Toast",
    "Interactions",
    "Use temporary notices for updates that do not require a decision. Provide visible dismiss and action labels.",
    "<ToastProvider><Toast defaultOpen><ToastTitle>Saved</ToastTitle><ToastClose>Dismiss</ToastClose></Toast><ToastViewport /></ToastProvider>",
  ],
] as const;

export const extendedComponents = [
  [
    "Grid",
    "Layout",
    "Arrange cards in responsive columns with themed gaps.",
    '<Grid minColumnWidth="16rem"><Card>First</Card><Card>Second</Card></Grid>',
  ],
  [
    "Slider",
    "Forms",
    "Provide a labelled numeric range and keep the selected value visible when it matters.",
    '<Slider aria-label="Volume" min={0} max={100} defaultValue={50} />',
  ],
  [
    "Tooltip",
    "Interactions",
    "Provide a short description on focus and hover. Keep essential information in visible text.",
    "<TooltipProvider><Tooltip><TooltipTrigger>Help</TooltipTrigger><TooltipContent>Choose a date for delivery.</TooltipContent></Tooltip></TooltipProvider>",
  ],
  [
    "Popover",
    "Interactions",
    "Open contextual content while keeping the trigger in reach.",
    '<Popover><PopoverTrigger>Settings</PopoverTrigger><PopoverContent aria-label="Settings"><PopoverClose>Done</PopoverClose></PopoverContent></Popover>',
  ],
  [
    "Dropdown",
    "Interactions",
    "Use an action menu for commands and label the trigger with its purpose.",
    "<Dropdown><DropdownTrigger>Report actions</DropdownTrigger><DropdownContent><DropdownItem onSelect={download}>Download</DropdownItem></DropdownContent></Dropdown>",
  ],
  [
    "Drawer",
    "Interactions",
    "Open a modal from the logical start or end edge. Include a title and a close action.",
    '<Drawer><DrawerTrigger>Show details</DrawerTrigger><DrawerContent side="end"><DrawerTitle>Details</DrawerTitle><DrawerDescription>Review this report.</DrawerDescription><DrawerClose>Done</DrawerClose></DrawerContent></Drawer>',
  ],
  [
    "BottomSheet",
    "Interactions",
    "Present a short modal task at the bottom edge of the viewport.",
    "<BottomSheet><BottomSheetTrigger>Review</BottomSheetTrigger><BottomSheetContent><BottomSheetTitle>Review</BottomSheetTitle><BottomSheetDescription>Review your files.</BottomSheetDescription><BottomSheetClose>Done</BottomSheetClose></BottomSheetContent></BottomSheet>",
  ],
  [
    "Calendar",
    "Forms",
    "Select a date in a keyboard-operable monthly grid using date-only values.",
    '<Calendar defaultValue="2026-11-28" weekStartsOn={1} onValueChange={setDate} />',
  ],
  [
    "DatePicker",
    "Forms",
    "Open a calendar from a button and submit the selected date as YYYY-MM-DD.",
    '<DatePicker label="Delivery date" name="deliveryDate" value={date} onValueChange={setDate} />',
  ],
  [
    "Table",
    "Display",
    "Use a caption and scoped row and column headers to identify table data.",
    '<Table><caption>Reports</caption><tbody><tr><th scope="row">Activity</th><td>Weekly</td></tr></tbody></Table>',
  ],
  [
    "Pagination",
    "Navigation",
    "Expose the current page and provide previous and next controls for a bounded set of pages.",
    '<Pagination aria-label="Report pages" totalPages={8} page={page} onPageChange={setPage} />',
  ],
  [
    "Stepper",
    "Navigation",
    "Identify the current step in an ordered workflow and optionally let people revisit steps.",
    '<Stepper steps={[{ id: "review", label: "Review" }]} currentStep="review" />',
  ],
  [
    "FileUpload",
    "Forms",
    "Offer a labelled picker and drag-and-drop target for accepted files.",
    '<FileUpload aria-label="Attach report" accept=".csv" onFilesChange={setFiles} />',
  ],
  [
    "NavigationMenu",
    "Navigation",
    "Expose page links and expandable groups in a navigation landmark.",
    '<NavigationMenu aria-label="Reports"><NavigationMenuList><NavigationMenuItem><NavigationMenuLink href="/reports">All reports</NavigationMenuLink></NavigationMenuItem></NavigationMenuList></NavigationMenu>',
  ],
  [
    "SearchInput",
    "Forms",
    "Label the search field and let people clear it without losing keyboard focus.",
    '<SearchInput aria-label="Search reports" value={query} onValueChange={setQuery} />',
  ],
] as const;

export const advancedComponents = [
  [
    "DataGrid",
    "Data",
    "Sort and select rows in a paginated HTML table. Give each row a stable identifier.",
    '<DataGrid caption="Reports" rows={reports} columns={columns} getRowId={(report) => report.id} selectable />',
  ],
  [
    "CommandPalette",
    "Interactions",
    "Filter commands, move through results with the arrow keys, and press Enter to run one.",
    '<CommandPalette commands={[{ id: "export", label: "Export report" }]} onSelect={runCommand} trigger={<Button>Open commands</Button>} />',
  ],
  [
    "TreeView",
    "Navigation",
    "Explore nested items with the arrow keys. Press Enter or Space to select the focused item.",
    '<TreeView label="Folders" nodes={[{ id: "reports", label: "Reports", children: [{ id: "daily", label: "Daily reports" }] }]} />',
  ],
  [
    "VirtualList",
    "Data",
    "Keep only visible and overscanned rows mounted. Supply row and viewport heights in pixels.",
    '<VirtualList label="History" items={events} height={240} rowHeight={40} getKey={(event) => event.id} renderItem={(event) => event.title} />',
  ],
  [
    "DragAndDrop",
    "Interactions",
    "Drag items between labelled targets or choose a destination from the item’s select control.",
    '<DragAndDrop label="Assignment" targets={teams} items={tasks} onMove={moveTask} />',
  ],
  [
    "KanbanBoard",
    "Interactions",
    "Organize cards in columns. Store card positions in your app and update them in onMove.",
    '<KanbanBoard label="Review workflow" columns={stages} cards={tasks} onMove={moveTask} />',
  ],
  [
    "Carousel",
    "Media",
    "Browse labelled slides with buttons or the arrow keys. Navigation advances on user input.",
    '<Carousel label="Highlights" slides={[{ id: "first", label: "Overview", content: <p>Reports by workspace</p> }]} />',
  ],
  [
    "ImageGallery",
    "Media",
    "Open full-size images in a dialog. Provide descriptive alternative text for each photograph.",
    '<ImageGallery label="Photos" images={[{ id: "moon", src: "/moon.jpg", alt: "Near side of the Moon" }]} />',
  ],
  [
    "SplitPane",
    "Layout",
    "Resize a pair of panes by dragging or using the divider’s arrow keys, Home and End.",
    '<SplitPane label="Resize folders" defaultPosition={40} primary={<p>Folders</p>} secondary={<p>Preview</p>} />',
  ],
  [
    "ResizablePanel",
    "Layout",
    "Adjust the size of a standalone panel in pixels. Choose horizontal or vertical resizing.",
    '<ResizablePanel label="Resize sidebar" minSize={160} maxSize={320}><p>Filters</p></ResizablePanel>',
  ],
  [
    "PricingCard",
    "SaaS",
    "Display a plan’s price, features, and selection action.",
    '<PricingCard plan={{ id: "team", name: "Team", price: "$24", interval: "month", features: ["Daily reports"] }} onSelect={choosePlan} />',
  ],
  [
    "PricingTable",
    "SaaS",
    "Show plans side by side and identify the active subscription.",
    '<PricingTable label="Workspace plans" plans={plans} selectedId={planId} onSelect={setPlanId} />',
  ],
  [
    "FeatureComparison",
    "SaaS",
    "Compare text values and feature availability in a table with row and column headers.",
    '<FeatureComparison caption="Plan features" columns={[{ id: "team", label: "Team" }]} features={[{ id: "csv", label: "CSV exports", values: { team: true } }]} />',
  ],
  [
    "SubscriptionCard",
    "SaaS",
    "Show the current plan, status, renewal date, and an optional management action.",
    '<SubscriptionCard plan="Team" status="Active" renewal={{ dateTime: "2026-12-27", label: "December 27" }} onManage={showBilling} />',
  ],
  [
    "ActivityFeed",
    "SaaS",
    "Display activity entries in the order supplied by the application.",
    '<ActivityFeed label="Workspace activity" entries={[{ id: "created", title: "Workspace created" }]} />',
  ],
  [
    "NotificationCenter",
    "SaaS",
    "Review notifications in a popover and mark individual or all entries as read.",
    "<NotificationCenter notifications={notifications} onRead={markRead} onReadAll={markAllRead} />",
  ],
] as const;

export const components = [
  ...foundationComponents,
  ...extendedComponents,
  ...advancedComponents,
] as const;

export function slugify(name: string) {
  return name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
}
