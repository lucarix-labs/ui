import {
  act,
  fireEvent,
  render,
  screen,
  userEvent,
  within,
} from "@testing-library/react-native";
import { useState } from "react";
import { View } from "react-native";
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Container,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTrigger,
  Divider,
  Heading,
  IconButton,
  Input,
  Label,
  Progress,
  Radio,
  RadioGroup,
  Select,
  Skeleton,
  Spinner,
  Stack,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Textarea,
  ThemeProvider,
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "../src/index";

describe("native actions and fields", () => {
  it("uses themed touch targets and blocks presses while loading", async () => {
    const press = jest.fn();
    const user = userEvent.setup();
    await render(
      <ThemeProvider mode="dark" preset="ocean" density="compact">
        <Button size="sm" onPress={press}>
          Save preferences
        </Button>
        <Button loading onPress={press}>
          Saving
        </Button>
        <IconButton icon={<View />} label="Refresh preview" onPress={press} />
        <Button>Use {"dark"} theme</Button>
      </ThemeProvider>,
    );
    const primary = screen.getByRole("button", { name: "Save preferences" });
    expect(primary).toHaveStyle({ minHeight: 44, backgroundColor: "#7DD3FC" });
    expect(screen.getByRole("button", { name: "Use dark theme" })).toHaveProp(
      "accessibilityLabel",
      "Use dark theme",
    );
    expect(
      screen.getByRole("button", { name: "Saving", busy: true }),
    ).toBeDisabled();
    await user.press(screen.getByRole("button", { name: "Saving" }));
    expect(press).not.toHaveBeenCalled();
    await user.press(primary);
    await user.press(screen.getByRole("button", { name: "Refresh preview" }));
    expect(press).toHaveBeenCalledTimes(2);
  });

  it("propagates native input changes and styles invalid and disabled states", async () => {
    const user = userEvent.setup();
    const change = jest.fn();
    await render(
      <ThemeProvider mode="dark">
        <Label required>Email</Label>
        <Input
          accessibilityLabel="Email"
          invalid
          onChangeText={change}
          autoCapitalize="none"
        />
        <Textarea
          accessibilityLabel="Delivery note"
          rows={4}
          defaultValue="Weekly"
        />
        <Input accessibilityLabel="Read only" editable={false} />
      </ThemeProvider>,
    );
    const email = screen.getByLabelText("Email");
    expect(email).toHaveStyle({ borderColor: "#FCA5A5" });
    expect(screen.getByLabelText("Delivery note")).toHaveProp(
      "multiline",
      true,
    );
    expect(screen.getByLabelText("Read only")).toBeDisabled();
    await user.type(email, "hi");
    expect(change).toHaveBeenLastCalledWith("hi");
  });

  it("supports uncontrolled checkbox and radio selection with a controlled native switch", async () => {
    const user = userEvent.setup();
    const radio = jest.fn();
    function Fields() {
      const [quiet, setQuiet] = useState(false);
      return (
        <Stack>
          <Checkbox label="Email summaries" />
          <RadioGroup defaultValue="weekly" onValueChange={radio}>
            <Radio label="Weekly" value="weekly" />
            <Radio label="Daily" value="daily" />
            <Radio label="Hourly" value="hourly" disabled />
          </RadioGroup>
          <Switch
            accessibilityLabel="Quiet hours"
            value={quiet}
            onValueChange={setQuiet}
          />
        </Stack>
      );
    }
    await render(
      <ThemeProvider>
        <Fields />
      </ThemeProvider>,
    );
    await user.press(screen.getByRole("checkbox", { name: "Email summaries" }));
    expect(screen.getByRole("checkbox", { checked: true })).toBeOnTheScreen();
    await user.press(screen.getByRole("radio", { name: "Daily" }));
    expect(radio).toHaveBeenCalledWith("daily");
    expect(
      screen.getByRole("radio", { name: "Weekly", checked: false }),
    ).toBeOnTheScreen();
    expect(
      screen.getByRole("radio", { name: "Daily", checked: true }),
    ).toBeOnTheScreen();
    expect(screen.getByRole("radio", { name: "Hourly" })).toBeDisabled();
    await fireEvent(
      screen.getByRole("switch", { name: "Quiet hours" }),
      "valueChange",
      true,
    );
    expect(
      screen.getByRole("switch", { name: "Quiet hours", checked: true }),
    ).toBeOnTheScreen();
  });

  it("opens a modal option list and reports the selected value", async () => {
    const onChange = jest.fn();
    const user = userEvent.setup();
    await render(
      <ThemeProvider>
        <Select
          label="Timezone"
          options={[
            { value: "india", label: "Asia/Kolkata" },
            { value: "uk", label: "Europe/London", disabled: true },
          ]}
          onValueChange={onChange}
        />
      </ThemeProvider>,
    );
    await user.press(screen.getByRole("combobox", { name: "Timezone" }));
    expect(screen.getByRole("radio", { name: "Europe/London" })).toBeDisabled();
    await user.press(screen.getByRole("radio", { name: "Asia/Kolkata" }));
    expect(onChange).toHaveBeenCalledWith("india");
    expect(
      screen.getByRole("combobox", { name: "Timezone" }),
    ).toHaveAccessibilityValue({ text: "Asia/Kolkata" });
    expect(screen.queryByRole("radio", { name: "Europe/London" })).toBeNull();
  });
});

describe("native display and feedback", () => {
  it("renders token-based cards, layout, scalable text and fallback initials", async () => {
    await render(
      <ThemeProvider mode="dark" overrides={{ dark: { spacing: { lg: 20 } } }}>
        <Container size="sm" testID="container">
          <Card testID="card" variant="filled">
            <Stack direction="row" gap="lg" testID="stack" wrap>
              <Avatar name="Asha Raman" />
              <Heading size="xl">Asha Raman</Heading>
              <Badge tone="success" variant="solid">
                Active
              </Badge>
            </Stack>
            <Text tone="muted">Workspace owner</Text>
            <Divider decorative={false} orientation="vertical" />
          </Card>
        </Container>
      </ThemeProvider>,
    );
    expect(screen.getByTestId("container")).toHaveStyle({
      maxWidth: 640,
      paddingHorizontal: 20,
    });
    expect(screen.getByTestId("card")).toHaveStyle({
      backgroundColor: "#1E2A3F",
    });
    expect(screen.getByTestId("stack")).toHaveStyle({
      gap: 20,
      flexWrap: "wrap",
    });
    expect(screen.getByRole("image", { name: "Asha Raman" })).toHaveTextContent(
      "AR",
    );
    expect(screen.getByRole("header", { name: "Asha Raman" })).not.toHaveProp(
      "allowFontScaling",
      false,
    );
    expect(screen.getByText("Active")).toBeOnTheScreen();
    expect(screen.getByRole("separator")).toBeOnTheScreen();
  });

  it("exposes progress and alerts while hiding decorative skeletons and loaders", async () => {
    await render(
      <ThemeProvider>
        <Progress label="Upload" value={150} max={100} />
        <Progress label="Preparing" />
        <Alert heading="Upload failed" tone="danger" live="assertive">
          <Text>Try again.</Text>
        </Alert>
        <Spinner label="Loading" />
        <Spinner />
        <Skeleton shape="circle" testID="skeleton" />
      </ThemeProvider>,
    );
    expect(
      screen.getByRole("progressbar", { name: "Upload" }),
    ).toHaveAccessibilityValue({ min: 0, max: 100, now: 100 });
    expect(
      screen.getByRole("progressbar", { name: "Preparing", busy: true }),
    ).toBeOnTheScreen();
    expect(
      screen.getByRole("progressbar", { name: "Loading" }),
    ).toBeOnTheScreen();
    expect(screen.getByText("Upload failed")).toBeOnTheScreen();
    expect(screen.queryByTestId("skeleton")).toBeNull();
  });
});

describe("native compound interactions", () => {
  it("opens and closes the themed dialog and reports controlled requests", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    await render(
      <ThemeProvider mode="dark">
        <Dialog onOpenChange={onChange}>
          <DialogTrigger>Review settings</DialogTrigger>
          <DialogContent label="Delivery settings" testID="panel">
            <DialogDescription>
              Choose how alerts are delivered.
            </DialogDescription>
            <DialogClose>Done</DialogClose>
          </DialogContent>
        </Dialog>
      </ThemeProvider>,
    );
    await user.press(screen.getByRole("button", { name: "Review settings" }));
    const panel = screen.getByTestId("panel");
    expect(panel).toHaveProp("accessibilityViewIsModal");
    expect(panel).toHaveStyle({ backgroundColor: "#121A2B" });
    expect(within(panel).getByText("Delivery settings")).toBeOnTheScreen();
    await user.press(within(panel).getByRole("button", { name: "Done" }));
    expect(onChange.mock.calls).toEqual([[true], [false]]);
    expect(screen.queryByTestId("panel")).toBeNull();
  });

  it("selects tabs and hides inactive force-mounted panels", async () => {
    const user = userEvent.setup();
    await render(
      <ThemeProvider>
        <Tabs defaultValue="general">
          <TabsList accessibilityLabel="Workspace">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>
          <TabsContent value="general">
            <Text>General settings</Text>
          </TabsContent>
          <TabsContent value="history" forceMount>
            <Text>Activity log</Text>
          </TabsContent>
        </Tabs>
      </ThemeProvider>,
    );
    expect(screen.queryByText("Activity log")).toBeNull();
    await user.press(screen.getByRole("tab", { name: "History" }));
    expect(
      screen.getByRole("tab", { name: "History", selected: true }),
    ).toBeOnTheScreen();
    expect(screen.getByText("Activity log")).toBeOnTheScreen();
    expect(screen.queryByText("General settings")).toBeNull();
  });

  it("updates accordion selection and keeps disabled items closed", async () => {
    const user = userEvent.setup();
    await render(
      <ThemeProvider>
        <Accordion type="single" defaultValue="sync" collapsible>
          <AccordionItem value="sync">
            <AccordionHeader>
              <AccordionTrigger>Sync</AccordionTrigger>
            </AccordionHeader>
            <AccordionContent forceMount>
              <Text>Sync settings</Text>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="archive">
            <AccordionTrigger>Archive</AccordionTrigger>
            <AccordionContent>
              <Text>Archive settings</Text>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="admin" disabled>
            <AccordionTrigger>Admin</AccordionTrigger>
            <AccordionContent>
              <Text>Admin settings</Text>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </ThemeProvider>,
    );
    await user.press(screen.getByRole("button", { name: "Archive" }));
    expect(
      screen.getByRole("button", { name: "Archive", expanded: true }),
    ).toBeOnTheScreen();
    expect(screen.queryByText("Sync settings")).toBeNull();
    expect(screen.getByRole("button", { name: "Admin" })).toBeDisabled();
    await user.press(screen.getByRole("button", { name: "Archive" }));
    expect(screen.queryByText("Archive settings")).toBeNull();
  });

  it("runs a toast action and dismisses the viewport item", async () => {
    const user = userEvent.setup();
    const undo = jest.fn();
    await render(
      <ThemeProvider>
        <ToastProvider duration={Infinity}>
          <ToastViewport>
            <Toast tone="success">
              <ToastTitle>Report archived</ToastTitle>
              <ToastDescription>Find it in the archive.</ToastDescription>
              <ToastAction altText="Undo archiving the report" onPress={undo}>
                Undo
              </ToastAction>
              <ToastClose>Dismiss</ToastClose>
            </Toast>
          </ToastViewport>
        </ToastProvider>
      </ThemeProvider>,
    );
    expect(screen.getByText("Report archived")).toBeOnTheScreen();
    await user.press(
      screen.getByRole("button", { name: "Undo archiving the report" }),
    );
    expect(undo).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Report archived")).toBeNull();
  });

  it("expires a timed toast and cleans up the scheduled dismissal on unmount", async () => {
    jest.useFakeTimers();
    try {
      const onOpenChange = jest.fn();
      const { unmount } = await render(
        <ThemeProvider>
          <Toast duration={500} onOpenChange={onOpenChange}>
            <ToastTitle>Saved</ToastTitle>
          </Toast>
        </ThemeProvider>,
      );
      await act(async () => {
        await jest.advanceTimersByTimeAsync(500);
      });
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(screen.queryByText("Saved")).toBeNull();
      await unmount();
    } finally {
      jest.useRealTimers();
    }
  });
});
