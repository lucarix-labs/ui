"use client";

import { bindInput, useForm } from "@lucarix/forms";
import * as UI from "@lucarix/ui";
import { Motion } from "@lucarix/motion";
import * as Charts from "@lucarix/charts";
import { RotateCcw } from "@lucarix/icons";
import { useState } from "react";

// Keep each demo self-contained. The reference pages display these same functions as source.

export function ButtonExample() {
  const [saved, setSaved] = useState(false);
  return (
    <UI.Button onClick={() => setSaved(!saved)}>
      {saved ? "Undo save" : "Save changes"}
    </UI.Button>
  );
}

export function IconButtonExample() {
  const [count, refresh] = useState(0);
  return (
    <UI.Stack direction="row" align="center">
      <UI.IconButton
        label="Refresh preview"
        icon={<RotateCcw size={18} />}
        onClick={() => refresh(count + 1)}
      />
      <output>Refreshes: {count}</output>
    </UI.Stack>
  );
}

export function InputExample() {
  return (
    <UI.Input
      label="Work email"
      labelPlacement="inside"
      type="email"
      placeholder="you@example.com"
      helperText="Use your company address."
      required
      messages={{ email: "Check the address, for example team@example.com." }}
    />
  );
}

export function TextareaExample() {
  return (
    <UI.Textarea
      label="Delivery note"
      rows={3}
      maxLength={180}
      showCount
      placeholder="Leave a note for the courier"
    />
  );
}

export function CheckboxExample() {
  return (
    <UI.Label>
      <UI.Checkbox /> Send me a copy
    </UI.Label>
  );
}

export function RadioExample() {
  return (
    <UI.Stack direction="row" wrap>
      <UI.Label>
        <UI.Radio name="frequency" value="weekly" /> Weekly
      </UI.Label>
      <UI.Label>
        <UI.Radio name="frequency" value="monthly" /> Monthly
      </UI.Label>
    </UI.Stack>
  );
}

export function SwitchExample() {
  return (
    <UI.Label>
      <UI.Switch /> Enable quiet hours
    </UI.Label>
  );
}

export function SelectExample() {
  const options = [
    { value: "maa", label: "Chennai", keywords: ["Madras"] },
    { value: "blr", label: "Bengaluru", keywords: ["Bangalore"] },
    { value: "bom", label: "Mumbai" },
    { value: "del", label: "Delhi" },
    { value: "sin", label: "Singapore" },
    { value: "sao", label: "São Paulo" },
  ];
  return (
    <UI.Select
      label="Office"
      labelPlacement="inside"
      placeholder="Choose a city"
      options={options}
      searchable
      clearable
      pageSize={3}
    />
  );
}

export function LabelExample() {
  return (
    <UI.Stack gap="sm">
      <UI.Label htmlFor="email" required>
        Work email
      </UI.Label>
      <UI.Input id="email" type="email" required />
    </UI.Stack>
  );
}

export function CardExample() {
  return (
    <UI.Card variant="filled">
      <UI.Text>Workspace details</UI.Text>
    </UI.Card>
  );
}

export function AvatarExample() {
  return (
    <UI.Stack direction="row">
      <UI.Avatar name="Asha Raman" />
      <UI.Avatar name="Kim Park" />
      <UI.Avatar name="Jules Lee" />
    </UI.Stack>
  );
}

export function BadgeExample() {
  return <UI.Badge tone="success">Active</UI.Badge>;
}

export function TextExample() {
  return (
    <UI.Text size="sm" tone="muted">
      Last saved today
    </UI.Text>
  );
}

export function HeadingExample() {
  return <UI.Heading as="h2">Delivery preferences</UI.Heading>;
}

export function StackExample() {
  return (
    <UI.Stack direction="row" gap="sm" wrap>
      <UI.Badge>Draft</UI.Badge>
      <UI.Badge>In review</UI.Badge>
      <UI.Badge tone="success">Published</UI.Badge>
    </UI.Stack>
  );
}

export function ContainerExample() {
  return (
    <UI.Container size="md">
      <UI.Text>Workspace settings</UI.Text>
    </UI.Container>
  );
}

export function DividerExample() {
  return (
    <UI.Stack>
      <UI.Text>Profile</UI.Text>
      <UI.Divider decorative={false} />
      <UI.Text>Account</UI.Text>
    </UI.Stack>
  );
}

export function SpinnerExample() {
  return <UI.Spinner label="Loading preferences" />;
}

export function SkeletonExample() {
  return (
    <UI.Stack>
      <UI.Text>Loading your profile…</UI.Text>
      <UI.Skeleton style={{ maxInlineSize: 180 }} />
    </UI.Stack>
  );
}

export function ProgressExample() {
  return <UI.Progress label="Upload" value={75} />;
}

export function AlertExample() {
  return (
    <UI.Alert tone="warning" heading="Review delivery">
      Choose a recipient.
    </UI.Alert>
  );
}

export function DialogExample() {
  return (
    <UI.Dialog>
      <UI.DialogTrigger asChild>
        <UI.Button>Review settings</UI.Button>
      </UI.DialogTrigger>
      <UI.DialogContent>
        <UI.DialogTitle>Review settings</UI.DialogTitle>
        <UI.DialogDescription>
          Your report arrives every Friday.
        </UI.DialogDescription>
        <UI.DialogClose asChild>
          <UI.Button>Done</UI.Button>
        </UI.DialogClose>
      </UI.DialogContent>
    </UI.Dialog>
  );
}

export function TabsExample() {
  return (
    <UI.Tabs defaultValue="overview">
      <UI.TabsList aria-label="Workspace">
        <UI.TabsTrigger value="overview">Overview</UI.TabsTrigger>
        <UI.TabsTrigger value="billing">Billing</UI.TabsTrigger>
      </UI.TabsList>
      <UI.TabsContent value="overview">Three active members</UI.TabsContent>
      <UI.TabsContent value="billing">Monthly plan</UI.TabsContent>
    </UI.Tabs>
  );
}

export function AccordionExample() {
  return (
    <UI.Accordion type="single" collapsible>
      <UI.AccordionItem value="delivery">
        <UI.AccordionHeader>
          <UI.AccordionTrigger>Delivery</UI.AccordionTrigger>
        </UI.AccordionHeader>
        <UI.AccordionContent>Every Friday</UI.AccordionContent>
      </UI.AccordionItem>
    </UI.Accordion>
  );
}

export function ToastExample() {
  const [open, setOpen] = useState(false);
  return (
    <UI.ToastProvider>
      <UI.Button onClick={() => setOpen(true)}>Show notification</UI.Button>
      <UI.Toast open={open} onOpenChange={setOpen}>
        <UI.ToastTitle>Saved</UI.ToastTitle>
        <UI.ToastClose>Dismiss</UI.ToastClose>
      </UI.Toast>
      <UI.ToastViewport />
    </UI.ToastProvider>
  );
}

export function GridExample() {
  return (
    <UI.Grid minColumnWidth="16rem">
      <UI.Card>First</UI.Card>
      <UI.Card>Second</UI.Card>
    </UI.Grid>
  );
}

export function SliderExample() {
  const [volume, setVolume] = useState(50);
  return (
    <UI.Stack>
      <UI.Label htmlFor="volume">Volume {volume}%</UI.Label>
      <UI.Slider id="volume" value={volume} onValueChange={setVolume} />
    </UI.Stack>
  );
}

export function TooltipExample() {
  return (
    <UI.TooltipProvider>
      <UI.Tooltip>
        <UI.TooltipTrigger asChild>
          <UI.Button>Help</UI.Button>
        </UI.TooltipTrigger>
        <UI.TooltipContent>Choose a date for delivery.</UI.TooltipContent>
      </UI.Tooltip>
    </UI.TooltipProvider>
  );
}

export function PopoverExample() {
  return (
    <UI.Popover>
      <UI.PopoverTrigger asChild>
        <UI.Button>Settings</UI.Button>
      </UI.PopoverTrigger>
      <UI.PopoverContent aria-label="Settings">
        <UI.PopoverClose>Done</UI.PopoverClose>
      </UI.PopoverContent>
    </UI.Popover>
  );
}

export function DropdownExample() {
  const [format, setFormat] = useState("PDF");
  return (
    <UI.Dropdown>
      <UI.DropdownTrigger asChild>
        <UI.Button>Format: {format}</UI.Button>
      </UI.DropdownTrigger>
      <UI.DropdownContent>
        <UI.DropdownItem onSelect={() => setFormat("CSV")}>CSV</UI.DropdownItem>
        <UI.DropdownItem onSelect={() => setFormat("PDF")}>PDF</UI.DropdownItem>
      </UI.DropdownContent>
    </UI.Dropdown>
  );
}

export function DrawerExample() {
  return (
    <UI.Drawer>
      <UI.DrawerTrigger asChild>
        <UI.Button>Show details</UI.Button>
      </UI.DrawerTrigger>
      <UI.DrawerContent side="end">
        <UI.DrawerTitle>Details</UI.DrawerTitle>
        <UI.DrawerDescription>Review this report.</UI.DrawerDescription>
        <UI.DrawerClose>Done</UI.DrawerClose>
      </UI.DrawerContent>
    </UI.Drawer>
  );
}

export function BottomSheetExample() {
  return (
    <UI.BottomSheet>
      <UI.BottomSheetTrigger asChild>
        <UI.Button>Review</UI.Button>
      </UI.BottomSheetTrigger>
      <UI.BottomSheetContent>
        <UI.BottomSheetTitle>Review</UI.BottomSheetTitle>
        <UI.BottomSheetDescription>
          Review your files.
        </UI.BottomSheetDescription>
        <UI.BottomSheetClose>Done</UI.BottomSheetClose>
      </UI.BottomSheetContent>
    </UI.BottomSheet>
  );
}

export function CalendarExample() {
  return (
    <UI.Calendar defaultValue="2026-12-12" weekStartsOn={1} locale="en-US" />
  );
}

export function DatePickerExample() {
  return <UI.DatePicker label="Delivery date" name="deliveryDate" />;
}

export function TableExample() {
  return (
    <UI.Table>
      <caption>Reports</caption>
      <tbody>
        <tr>
          <th scope="row">Activity</th>
          <td>Weekly</td>
        </tr>
      </tbody>
    </UI.Table>
  );
}

export function PaginationExample() {
  return (
    <UI.Pagination aria-label="Report pages" totalPages={8} defaultPage={1} />
  );
}

export function StepperExample() {
  const [step, setStep] = useState("review");
  return (
    <UI.Stepper
      steps={[
        { id: "draft", label: "Draft" },
        { id: "review", label: "Review" },
        { id: "send", label: "Send" },
      ]}
      currentStep={step}
      onStepChange={setStep}
    />
  );
}

export function FileUploadExample() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <UI.Stack>
      <UI.FileUpload
        aria-label="Attach report"
        accept=".csv"
        onFilesChange={setFiles}
      />
      <output>{files.map((f) => f.name).join(", ")}</output>
    </UI.Stack>
  );
}

export function NavigationMenuExample() {
  return (
    <UI.NavigationMenu aria-label="Reports">
      <UI.NavigationMenuList>
        <UI.NavigationMenuItem>
          <UI.NavigationMenuLink href="/components/">
            Components
          </UI.NavigationMenuLink>
        </UI.NavigationMenuItem>
      </UI.NavigationMenuList>
    </UI.NavigationMenu>
  );
}

export function SearchInputExample() {
  const [query, setQuery] = useState("");
  return (
    <UI.Stack>
      <UI.SearchInput
        aria-label="Search reports"
        value={query}
        onValueChange={setQuery}
      />
      <output>
        {["Daily report", "Sales report", "Revenue"]
          .filter((r) => r.toLowerCase().includes(query.toLowerCase()))
          .join(", ") || "No results"}
      </output>
    </UI.Stack>
  );
}

export function DataGridExample() {
  const reports = [
    { id: "1", name: "Weekly sales", owner: "Maya", records: 128 },
    { id: "2", name: "Orders", owner: "Alex", records: 56 },
    { id: "3", name: "Returns", owner: "Sam", records: 12 },
  ];
  const columns: UI.DataGridColumn<(typeof reports)[number]>[] = [
    { id: "name", label: "Report", value: (r) => r.name },
    { id: "owner", label: "Owner", value: (r) => r.owner },
    { id: "records", label: "Rows", value: (r) => r.records },
  ];
  return (
    <UI.DataGrid
      caption="Team reports"
      rows={reports}
      columns={columns}
      getRowId={(r) => r.id}
      getRowLabel={(r) => r.name}
      selectable
    />
  );
}

export function CommandPaletteExample() {
  const [section, setSection] = useState("Overview");
  return (
    <UI.Stack>
      <UI.CommandPalette
        commands={["Overview", "Reports", "Billing"].map((label) => ({
          id: label,
          label,
        }))}
        onSelect={setSection}
        trigger={<UI.Button>Open commands</UI.Button>}
      />
      <UI.Text>Current section: {section}</UI.Text>
    </UI.Stack>
  );
}

export function TreeViewExample() {
  return (
    <UI.TreeView
      label="Folders"
      nodes={[
        {
          id: "reports",
          label: "Reports",
          children: [{ id: "daily", label: "Daily reports" }],
        },
      ]}
    />
  );
}

export function VirtualListExample() {
  const events = Array.from({ length: 5000 }, (_, id) => ({
    id,
    name: "Event " + (id + 1),
  }));
  return (
    <UI.VirtualList
      label="History"
      items={events}
      height={240}
      rowHeight={40}
      getKey={(event) => event.id}
      renderItem={(event) => event.name}
    />
  );
}

export function DragAndDropExample() {
  const columns = [
    { id: "todo", label: "To do" },
    { id: "done", label: "Done" },
  ];
  const [cards, setCards] = useState([
    { id: "design", label: "Review design", targetId: "todo" },
    { id: "copy", label: "Write copy", targetId: "done" },
  ]);
  function move(id: string, targetId: string, before?: string) {
    setCards((current) => {
      const item = current.find((c) => c.id === id);
      if (!item) return current;
      const next = current.filter((c) => c.id !== id);
      const at = next.findIndex((c) => c.id === before);
      next.splice(at < 0 ? next.length : at, 0, { ...item, targetId });
      return next;
    });
  }
  return (
    <UI.DragAndDrop
      label="Project tasks"
      targets={columns}
      items={cards}
      onMove={move}
    />
  );
}

export function KanbanBoardExample() {
  const columns = [
    { id: "todo", label: "To do" },
    { id: "done", label: "Done" },
  ];
  const [cards, setCards] = useState([
    { id: "design", label: "Review design", columnId: "todo" },
    { id: "copy", label: "Write copy", columnId: "done" },
  ]);
  function move(id: string, columnId: string, before?: string) {
    setCards((current) => {
      const item = current.find((c) => c.id === id);
      if (!item) return current;
      const next = current.filter((c) => c.id !== id);
      const at = next.findIndex((c) => c.id === before);
      next.splice(at < 0 ? next.length : at, 0, { ...item, columnId });
      return next;
    });
  }
  return (
    <UI.KanbanBoard
      label="Project tasks"
      columns={columns}
      cards={cards}
      onMove={move}
    />
  );
}

export function CarouselExample() {
  return (
    <UI.Carousel
      label="Highlights"
      slides={["Team reports", "Pending reviews", "Recent activity"].map(
        (label) => ({ id: label, label, content: <UI.Text>{label}</UI.Text> }),
      )}
    />
  );
}

export function ImageGalleryExample() {
  return (
    <UI.ImageGallery
      label="Planets"
      images={[
        { id: "moon", src: "/moon.jpg", alt: "Near side of the Moon" },
        { id: "mars", src: "/mars.jpg", alt: "Global view of Mars" },
      ]}
    />
  );
}

export function SplitPaneExample() {
  return (
    <UI.SplitPane
      label="Resize folders"
      defaultPosition={40}
      primary={<p>Folders</p>}
      secondary={<p>Preview</p>}
    />
  );
}

export function ResizablePanelExample() {
  return (
    <UI.ResizablePanel label="Resize sidebar" minSize={160} maxSize={320}>
      <p>Filters</p>
    </UI.ResizablePanel>
  );
}

export function PricingCardExample() {
  const [selected, setSelected] = useState(false);
  return (
    <UI.PricingCard
      plan={{
        id: "team",
        name: "Team",
        price: "$24",
        interval: "month",
        features: ["Daily reports"],
      }}
      selected={selected}
      onSelect={() => setSelected(true)}
    />
  );
}

export function PricingTableExample() {
  const [planId, setPlanId] = useState("solo");
  const plans = [
    { id: "solo", name: "Solo", price: "Free", features: ["1 user"] },
    { id: "team", name: "Team", price: "$24", features: ["5 users"] },
  ];
  return (
    <UI.PricingTable
      label="Workspace plans"
      plans={plans}
      selectedId={planId}
      onSelect={setPlanId}
    />
  );
}

export function FeatureComparisonExample() {
  return (
    <UI.FeatureComparison
      caption="Plan features"
      columns={[{ id: "team", label: "Team" }]}
      features={[{ id: "csv", label: "CSV exports", values: { team: true } }]}
    />
  );
}

export function SubscriptionCardExample() {
  return (
    <UI.SubscriptionCard
      plan="Team"
      status="Active"
      renewal={{ dateTime: "2026-12-27", label: "December 27" }}
    />
  );
}

export function ActivityFeedExample() {
  return (
    <UI.ActivityFeed
      label="Workspace activity"
      entries={[{ id: "created", title: "Workspace created" }]}
    />
  );
}

export function NotificationCenterExample() {
  const [read, setRead] = useState(false);
  return (
    <UI.NotificationCenter
      notifications={[{ id: "one", title: "Your export is ready", read }]}
      onRead={() => setRead(true)}
      onReadAll={() => setRead(true)}
    />
  );
}

export function LineChartExample() {
  const { theme } = UI.useTheme();
  return (
    <Charts.LineChart
      theme={theme}
      label="Weekly sales in units"
      data={[24, 56, 35, 68, 72].map((sales, index) => ({
        label: "W" + (index + 1),
        values: { sales },
      }))}
      series={[{ key: "sales", label: "Sales" }]}
    />
  );
}

export function AreaChartExample() {
  const { theme } = UI.useTheme();
  return (
    <Charts.AreaChart
      theme={theme}
      label="Weekly sales in units"
      data={[24, 56, 35, 68, 72].map((sales, index) => ({
        label: "W" + (index + 1),
        values: { sales },
      }))}
      series={[{ key: "sales", label: "Sales" }]}
    />
  );
}

export function BarChartExample() {
  const { theme } = UI.useTheme();
  return (
    <Charts.BarChart
      theme={theme}
      label="Weekly sales in units"
      data={[24, 56, 35, 68, 72].map((sales, index) => ({
        label: "W" + (index + 1),
        values: { sales },
      }))}
      series={[{ key: "sales", label: "Sales" }]}
    />
  );
}

export function PieChartExample() {
  const { theme } = UI.useTheme();
  return (
    <Charts.PieChart
      theme={theme}
      label="Weekly sales in units"
      data={[
        { label: "Online", value: 34 },
        { label: "Store", value: 46 },
      ]}
    />
  );
}

export function DonutChartExample() {
  const { theme } = UI.useTheme();
  return (
    <Charts.DonutChart
      theme={theme}
      label="Weekly sales in units"
      data={[
        { label: "Online", value: 34 },
        { label: "Store", value: 46 },
      ]}
    />
  );
}

export function SparklineExample() {
  const { theme } = UI.useTheme();
  return (
    <Charts.Sparkline
      theme={theme}
      label="Weekly sales in units"
      values={[14, 20, 17, 24, 36, 30, 38]}
    />
  );
}

export function MotionExample() {
  const [visible, setVisible] = useState(true);
  return (
    <UI.Stack gap="sm">
      <UI.Button onClick={() => setVisible(!visible)}>
        {visible ? "Hide receipt" : "Show receipt"}
      </UI.Button>
      <Motion visible={visible} preset="slide" duration={320} distance={18}>
        <UI.Card>
          <UI.Text>Payment received · Order #1042</UI.Text>
        </UI.Card>
      </Motion>
    </UI.Stack>
  );
}

export function PercentageInputExample() {
  return (
    <UI.PercentageInput
      label="Discount"
      locale="en-US"
      defaultValue="12.5"
      fractionDigits={1}
      min={0}
      max={50}
      labelPlacement="inside"
      helperText="Choose a discount from 0% to 50%."
    />
  );
}

export function CurrencyInputExample() {
  return (
    <UI.CurrencyInput
      label="Project budget"
      currency="INR"
      locale="en-IN"
      labelPlacement="inside"
      defaultValue="123456.78"
    />
  );
}

export function PhoneInputExample() {
  return (
    <UI.PhoneInput
      label="Mobile number"
      country="IN"
      placeholder="+91 98765 43210"
      helperText="Include a country code outside India."
    />
  );
}

export function PasswordInputExample() {
  return (
    <UI.PasswordInput
      label="New password"
      minLength={12}
      autoComplete="new-password"
      helperText="Use at least 12 characters."
    />
  );
}

export function OtpInputExample() {
  return (
    <UI.OtpInput
      label="Verification code"
      length={6}
      placeholder="000000"
      required
    />
  );
}

export function MultiSelectExample() {
  const directory = Array.from({ length: 1000 }, (_, index) => ({
    value: String(index + 1),
    label: "Team " + (index + 1),
  }));
  return (
    <UI.MultiSelect
      label="Teams"
      options={[]}
      searchable
      virtualized
      pageSize={200}
      maxSelected={3}
      clearable
      loadOptions={async ({ query, cursor, pageSize }) => {
        const matches = directory.filter((item) =>
          item.label.toLowerCase().includes(query.toLowerCase()),
        );
        const start =
          cursor === null
            ? 0
            : matches.findIndex((item) => item.value === cursor) + 1;
        const options = matches.slice(start, start + pageSize);
        return {
          options,
          nextCursor:
            start + options.length < matches.length
              ? options[options.length - 1]!.value
              : null,
        };
      }}
    />
  );
}

export function DateRangePickerExample() {
  return (
    <UI.DateRangePicker
      label="Travel dates"
      startLabel="Departure"
      endLabel="Return"
      clearable
    />
  );
}

export function FormErrorSummaryExample() {
  const form = useForm({
    initialValues: { title: "" },
    rules: { title: (v) => (v.trim() ? undefined : "Enter a project title.") },
  });
  return (
    <UI.Stack>
      <UI.FormErrorSummary items={form.summary} />
      <UI.Input label="Project title" {...bindInput(form.field("title"))} />
      <UI.Button onClick={() => void form.submit(() => {})}>
        Check title
      </UI.Button>
    </UI.Stack>
  );
}
