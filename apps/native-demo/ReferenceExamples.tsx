import { Motion } from "@lucarix/motion/native";
import * as Charts from "@lucarix/charts/native";
import { bindInput, useForm } from "@lucarix/forms";
import { RotateCcw } from "@lucarix/icons/native";
import {
  pick,
  errorCodes,
  isErrorWithCode,
} from "@react-native-documents/picker";
import * as UI from "@lucarix/native";
import { useState } from "react";
import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export function AppBarExample() {
  return <UI.AppBar title="Report inbox" subtitle="Weekly summaries" />;
}

export function ListItemExample() {
  const [read, setRead] = useState(false);
  return (
    <UI.ListItem
      title="Weekly report"
      description={read ? "Read" : "Tap to open"}
      onPress={() => setRead(true)}
    />
  );
}

export function ActionSheetExample() {
  const insets = useSafeAreaInsets();
  const [choice, setChoice] = useState("Choose an action");
  return (
    <UI.SafeArea insets={insets}>
      <UI.ActionSheet
        title="Report actions"
        triggerLabel={choice}
        items={[
          { id: "Approved", label: "Approve" },
          { id: "Archived", label: "Archive" },
        ]}
        onSelect={setChoice}
      />
    </UI.SafeArea>
  );
}

export function PullToRefreshExample() {
  const [refreshing, setRefreshing] = useState(false);
  const [count, setCount] = useState(0);
  return (
    <ScrollView
      alwaysBounceVertical
      refreshControl={
        <UI.PullToRefresh
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            setCount((n) => n + 1);
            setTimeout(() => setRefreshing(false), 600);
          }}
        />
      }
    >
      <UI.Text>Pull down to refresh. Refreshes: {count}</UI.Text>
    </ScrollView>
  );
}

export function KeyboardAwareContainerExample() {
  return (
    <UI.KeyboardAwareContainer>
      <UI.Input accessibilityLabel="Report title" placeholder="Report title" />
    </UI.KeyboardAwareContainer>
  );
}

export function SwipeableRowExample() {
  const [archived, setArchived] = useState(false);
  return (
    <UI.SwipeableRow
      label="Weekly report"
      action={{
        label: archived ? "Restore" : "Archive",
        onPress: () => setArchived(!archived),
      }}
    >
      <UI.ListItem
        title="Weekly report"
        description={archived ? "Archived" : "Inbox"}
      />
    </UI.SwipeableRow>
  );
}

export function SafeAreaExample() {
  const insets = useSafeAreaInsets();
  return (
    <UI.SafeArea insets={insets}>
      <UI.Text>Content inside the safe area</UI.Text>
    </UI.SafeArea>
  );
}

export function MotionExample() {
  const [visible, setVisible] = useState(true);
  return (
    <UI.Stack gap="sm">
      <UI.Button onPress={() => setVisible(!visible)}>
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
      <UI.Button onPress={() => void form.submit(() => {})}>
        Check title
      </UI.Button>
    </UI.Stack>
  );
}

export function ButtonExample() {
  const [saved, setSaved] = useState(false);
  return (
    <UI.Button onPress={() => setSaved(!saved)}>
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
        onPress={() => refresh(count + 1)}
      />
      <UI.Text>Refreshes: {count}</UI.Text>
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
      numberOfLines={3}
      maxLength={180}
      showCount
      placeholder="Leave a note for the courier"
    />
  );
}

export function CheckboxExample() {
  return <UI.Checkbox label="Send me a copy" />;
}

export function RadioExample() {
  return (
    <UI.RadioGroup accessibilityLabel="Frequency" defaultValue="weekly">
      <UI.Radio value="weekly" label="Weekly" />
      <UI.Radio value="monthly" label="Monthly" />
    </UI.RadioGroup>
  );
}

export function SwitchExample() {
  return <UI.Switch label="Enable quiet hours" />;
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
  return <UI.Label>Workspace</UI.Label>;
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
  return <UI.Heading>Delivery preferences</UI.Heading>;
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
      <UI.Divider />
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
      <UI.Skeleton style={{ maxWidth: 180 }} />
    </UI.Stack>
  );
}

export function ProgressExample() {
  return <UI.Progress label="Upload" value={75} />;
}

export function AlertExample() {
  return (
    <UI.Alert tone="warning" heading="Review delivery">
      <UI.Text>Choose a recipient.</UI.Text>
    </UI.Alert>
  );
}

export function DialogExample() {
  return (
    <UI.Dialog>
      <UI.DialogTrigger>Review settings</UI.DialogTrigger>
      <UI.DialogContent label="Review settings">
        <UI.DialogDescription>
          Your report arrives every Friday.
        </UI.DialogDescription>
        <UI.DialogClose>Done</UI.DialogClose>
      </UI.DialogContent>
    </UI.Dialog>
  );
}

export function TabsExample() {
  return (
    <UI.Tabs defaultValue="overview">
      <UI.TabsList accessibilityLabel="Workspace">
        <UI.TabsTrigger value="overview">Overview</UI.TabsTrigger>
        <UI.TabsTrigger value="billing">Billing</UI.TabsTrigger>
      </UI.TabsList>
      <UI.TabsContent value="overview">
        <UI.Text>Three active members</UI.Text>
      </UI.TabsContent>
      <UI.TabsContent value="billing">
        <UI.Text>Monthly plan</UI.Text>
      </UI.TabsContent>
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
        <UI.AccordionContent>
          <UI.Text>Every Friday</UI.Text>
        </UI.AccordionContent>
      </UI.AccordionItem>
    </UI.Accordion>
  );
}

export function ToastExample() {
  const [open, setOpen] = useState(false);
  return (
    <UI.ToastProvider>
      <UI.Button onPress={() => setOpen(true)}>Show notification</UI.Button>
      <UI.ToastViewport>
        <UI.Toast open={open} onOpenChange={setOpen} announcement="Saved">
          <UI.ToastTitle>Saved</UI.ToastTitle>
          <UI.ToastClose>Dismiss</UI.ToastClose>
        </UI.Toast>
      </UI.ToastViewport>
    </UI.ToastProvider>
  );
}

export function GridExample() {
  return (
    <UI.Grid minColumnWidth={128}>
      <UI.Card>
        <UI.Text>First</UI.Text>
      </UI.Card>
      <UI.Card>
        <UI.Text>Second</UI.Text>
      </UI.Card>
    </UI.Grid>
  );
}

export function SliderExample() {
  return <UI.Slider label="Volume" defaultValue={50} />;
}

export function TooltipExample() {
  return <UI.Tooltip label="Help" message="Choose a date for delivery." />;
}

export function PopoverExample() {
  return (
    <UI.Popover label="Settings" title="Settings">
      <UI.Text>Workspace preferences</UI.Text>
    </UI.Popover>
  );
}

export function DropdownExample() {
  const [format, setFormat] = useState("PDF");
  return (
    <UI.Dropdown
      label={"Format: " + format}
      items={["PDF", "CSV"].map((label) => ({ label, value: label }))}
      onSelect={setFormat}
    />
  );
}

export function DrawerExample() {
  return (
    <UI.Drawer>
      <UI.DrawerTrigger>Details</UI.DrawerTrigger>
      <UI.DrawerContent label="Details">
        <UI.Text>Review this report.</UI.Text>
        <UI.DrawerClose>Done</UI.DrawerClose>
      </UI.DrawerContent>
    </UI.Drawer>
  );
}

export function BottomSheetExample() {
  return (
    <UI.BottomSheet>
      <UI.BottomSheetTrigger>Details</UI.BottomSheetTrigger>
      <UI.BottomSheetContent label="Details">
        <UI.Text>Review this report.</UI.Text>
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
  return <UI.DatePicker label="Delivery date" />;
}

export function TableExample() {
  return (
    <UI.Table
      columns={[{ key: "activity", label: "Activity" }]}
      rows={[{ id: "a", cells: { activity: "Weekly" } }]}
      caption="Reports"
    />
  );
}

export function PaginationExample() {
  return (
    <UI.Pagination
      accessibilityLabel="Report pages"
      totalPages={8}
      defaultPage={1}
    />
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
  return (
    <UI.FileUpload
      label="Attach a file"
      pickFiles={async ({ multiple }) => {
        try {
          const files = await pick({ allowMultiSelection: multiple });
          return files.map((f) => ({
            name: f.name ?? "Attachment",
            uri: f.uri,
          }));
        } catch (error) {
          if (
            isErrorWithCode(error) &&
            error.code === errorCodes.OPERATION_CANCELED
          )
            return null;
          throw error;
        }
      }}
    />
  );
}

export function NavigationMenuExample() {
  return (
    <UI.NavigationMenu
      accessibilityLabel="Reports"
      items={[
        { id: "a", label: "Reports" },
        { id: "b", label: "Settings" },
      ]}
      defaultValue="a"
    />
  );
}

export function SearchInputExample() {
  const [query, setQuery] = useState("");
  return (
    <UI.Stack>
      <UI.SearchInput
        accessibilityLabel="Search reports"
        value={query}
        onValueChange={setQuery}
      />
      <UI.Text>
        {["Daily report", "Sales report", "Revenue"]
          .filter((r) => r.toLowerCase().includes(query.toLowerCase()))
          .join(", ") || "No results"}
      </UI.Text>
    </UI.Stack>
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
