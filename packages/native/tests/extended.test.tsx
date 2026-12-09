import { act, fireEvent, render, screen } from "@testing-library/react-native";
import {
  BottomSheet,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetTrigger,
  Calendar,
  DatePicker,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTrigger,
  Dropdown,
  FileUpload,
  Grid,
  NavigationMenu,
  Pagination,
  Popover,
  SearchInput,
  Slider,
  Stepper,
  Table,
  Text,
  ThemeProvider,
  Tooltip,
} from "../src/index";

describe("extended native controls", () => {
  it("clears a search through the shared value callback", async () => {
    const change = jest.fn();
    await render(
      <ThemeProvider>
        <SearchInput
          accessibilityLabel="Find reports"
          defaultValue="Weekly"
          onValueChange={change}
        />
      </ThemeProvider>,
    );
    await fireEvent.press(screen.getByRole("button", { name: "Clear search" }));
    expect(change).toHaveBeenCalledWith("");
    expect(screen.getByLabelText("Find reports")).toHaveProp("value", "");
  });

  it("bounds the native slider and forwards its adjustable state and updates", async () => {
    const change = jest.fn();
    const { rerender } = await render(
      <ThemeProvider>
        <Slider
          label="Frequency"
          min={1}
          max={10}
          defaultValue={18}
          direction="rtl"
          onValueChange={change}
        />
      </ThemeProvider>,
    );
    const slider = screen.getByRole("adjustable", { name: "Frequency" });
    expect(slider).toHaveAccessibilityValue({ min: 1, max: 10, now: 10 });
    expect(slider).toHaveProp("inverted", true);
    await fireEvent(slider, "valueChange", 5);
    expect(change).toHaveBeenCalledWith(5);
    expect(screen.getByRole("adjustable")).toHaveAccessibilityValue({
      min: 1,
      max: 10,
      now: 5,
    });
    await rerender(
      <ThemeProvider>
        <Slider label="Frequency" min={1} max={1} />
      </ThemeProvider>,
    );
    expect(screen.getByRole("adjustable")).toBeDisabled();
  });

  it("keeps the existing file on cancellation and allows a later selection to be cleared", async () => {
    const existing = { uri: "file:///existing.txt", name: "existing.txt" };
    const replacement = {
      uri: "file:///replacement.txt",
      name: "replacement.txt",
    };
    const pickFiles = jest
      .fn()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce([replacement, existing]);
    const change = jest.fn();
    await render(
      <ThemeProvider>
        <FileUpload
          defaultValue={[existing]}
          pickFiles={pickFiles}
          onFilesChange={change}
        />
      </ThemeProvider>,
    );
    await fireEvent.press(screen.getByRole("button", { name: "Choose files" }));
    expect(screen.getByText("existing.txt")).toBeOnTheScreen();
    expect(change).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole("button", { name: "Choose files" }));
    expect(pickFiles).toHaveBeenCalledWith({ multiple: false });
    expect(screen.getByText("replacement.txt")).toBeOnTheScreen();
    expect(change).toHaveBeenCalledWith([replacement]);
    await fireEvent.press(screen.getByRole("button", { name: "Clear files" }));
    expect(change).toHaveBeenLastCalledWith([]);
  });

  it("blocks concurrent file-picking requests", async () => {
    let resolvePicker!: (files: null) => void;
    const pickFiles = jest.fn(
      () =>
        new Promise<null>((resolve) => {
          resolvePicker = resolve;
        }),
    );
    await render(
      <ThemeProvider>
        <FileUpload pickFiles={pickFiles} />
      </ThemeProvider>,
    );
    const trigger = screen.getByRole("button", { name: "Choose files" });
    await fireEvent.press(trigger);
    await fireEvent.press(trigger);
    expect(pickFiles).toHaveBeenCalledTimes(1);
    await act(() => resolvePicker(null));
    expect(screen.getByRole("button", { name: "Choose files" })).toBeEnabled();
  });

  it("honors inclusive date bounds and selects a leap day", async () => {
    const change = jest.fn();
    await render(
      <ThemeProvider>
        <Calendar
          defaultValue="2024-01-31"
          min="2024-01-30"
          max="2024-02-29"
          onValueChange={change}
        />
      </ThemeProvider>,
    );
    expect(
      screen.getByRole("button", { name: "Previous month" }),
    ).toBeDisabled();
    await fireEvent.press(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByText("February 2024")).toBeOnTheScreen();
    await fireEvent.press(
      screen.getByRole("button", { name: "Thursday, February 29, 2024" }),
    );
    expect(change).toHaveBeenCalledWith("2024-02-29");
    expect(
      screen.getByRole("button", {
        name: "Thursday, February 29, 2024",
        selected: true,
      }),
    ).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled();
  });

  it("presents and dismisses the date picker sheet on selection", async () => {
    await render(
      <ThemeProvider>
        <DatePicker label="Delivery date" defaultValue="2024-02-29" />
      </ThemeProvider>,
    );
    await fireEvent.press(
      screen.getByRole("button", { name: "Delivery date, Feb 29, 2024" }),
    );
    await fireEvent.press(
      screen.getByRole("button", { name: "Wednesday, February 28, 2024" }),
    );
    expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
    expect(
      screen.getByRole("button", { name: "Delivery date, Feb 28, 2024" }),
    ).toBeOnTheScreen();
  });

  it("lays out grid columns and exposes table headers, the current step and the active menu item", async () => {
    const change = jest.fn();
    await render(
      <ThemeProvider>
        <Grid testID="grid" minColumnWidth={100}>
          <Text>First</Text>
          <Text>Second</Text>
        </Grid>
        <Table
          caption="Reports"
          columns={[{ key: "title", label: "Report" }]}
          rows={[{ id: "1", cells: { title: "Activity" } }]}
        />
        <Stepper
          currentStep="files"
          steps={[
            { id: "reports", label: "Reports" },
            { id: "files", label: "Files" },
          ]}
          onStepChange={change}
        />
        <NavigationMenu
          items={[
            { id: "reports", label: "Reports" },
            { id: "files", label: "Files" },
          ]}
          onValueChange={change}
        />
      </ThemeProvider>,
    );
    const grid = screen.getByTestId("grid");
    await fireEvent(grid, "layout", {
      nativeEvent: { layout: { x: 0, y: 0, width: 240, height: 60 } },
    });
    expect(screen.getByText("Second").parent).toHaveStyle({ width: 114 });
    expect(screen.getByRole("header", { name: "Report" })).toBeOnTheScreen();
    expect(screen.getByLabelText("Report, Activity")).toBeOnTheScreen();
    expect(
      screen.getByRole("button", {
        name: "Step 2, Files, current step",
        selected: true,
      }),
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Files" }));
    expect(change).toHaveBeenCalledWith("files");
    expect(
      screen.getByRole("button", { name: "Files", selected: true }),
    ).toBeOnTheScreen();
  });

  it("bounds pagination to a small group and honors controlled selection", async () => {
    const change = jest.fn();
    await render(
      <ThemeProvider>
        <Pagination totalPages={500} page={250} onPageChange={change} />
      </ThemeProvider>,
    );
    expect(screen.getAllByRole("button")).toHaveLength(7);
    await fireEvent.press(screen.getByRole("button", { name: "Next" }));
    expect(change).toHaveBeenCalledWith(251);
    expect(
      screen.getByRole("button", { name: "Page 250", selected: true }),
    ).toBeOnTheScreen();
  });

  it("shows touch help and executes a dropdown action", async () => {
    const select = jest.fn();
    await render(
      <ThemeProvider>
        <Tooltip label="Help" message="Choose a date" />
        <Popover label="Details" title="Report details">
          <Text>Report notes</Text>
        </Popover>
        <Dropdown
          label="Actions"
          items={[{ value: "report", label: "View report" }]}
          onSelect={select}
        />
      </ThemeProvider>,
    );
    await fireEvent.press(screen.getByRole("button", { name: "Help" }));
    expect(screen.getByText("Choose a date")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Details" }));
    expect(screen.getByText("Report notes")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Close" }));
    await fireEvent.press(screen.getByRole("button", { name: "Actions" }));
    await fireEvent.press(screen.getByRole("button", { name: "View report" }));
    expect(select).toHaveBeenCalledWith("report");
    expect(screen.queryByRole("button", { name: "View report" })).toBeNull();
  });

  it("sets modal accessibility and dismisses the drawer and bottom sheet", async () => {
    await render(
      <ThemeProvider>
        <Drawer>
          <DrawerTrigger>Open drawer</DrawerTrigger>
          <DrawerContent label="Summary" testID="drawer">
            <DrawerClose>Close drawer</DrawerClose>
          </DrawerContent>
        </Drawer>
        <BottomSheet>
          <BottomSheetTrigger>Open sheet</BottomSheetTrigger>
          <BottomSheetContent label="Review" testID="sheet">
            <BottomSheetClose>Close sheet</BottomSheetClose>
          </BottomSheetContent>
        </BottomSheet>
      </ThemeProvider>,
    );
    await fireEvent.press(screen.getByRole("button", { name: "Open drawer" }));
    expect(screen.getByTestId("drawer")).toHaveProp(
      "accessibilityViewIsModal",
      true,
    );
    await fireEvent.press(screen.getByRole("button", { name: "Close drawer" }));
    expect(screen.queryByTestId("drawer")).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "Open sheet" }));
    expect(screen.getByTestId("sheet")).toHaveProp(
      "accessibilityViewIsModal",
      true,
    );
    await fireEvent.press(screen.getByRole("button", { name: "Close sheet" }));
    expect(screen.queryByTestId("sheet")).toBeNull();
  });
});
