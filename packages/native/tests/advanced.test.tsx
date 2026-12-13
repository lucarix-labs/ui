import { fireEvent, render, screen } from "@testing-library/react-native";
import type { RefreshControlProps } from "react-native";
import {
  ActionSheet,
  AppBar,
  BottomSheet,
  BottomSheetContent,
  Button,
  Drawer,
  DrawerContent,
  KeyboardAwareContainer,
  ListItem,
  PullToRefresh,
  SafeArea,
  SwipeableRow,
  Text,
  ThemeProvider,
} from "../src/index";

jest.mock(
  "react-native/Libraries/Components/RefreshControl/RefreshControl",
  () => {
    const { createElement } =
      jest.requireActual<typeof import("react")>("react");
    const { View } =
      jest.requireActual<typeof import("react-native")>("react-native");
    return {
      __esModule: true,
      default: (props: RefreshControlProps) => createElement(View, props),
    };
  },
);

describe("advanced native controls", () => {
  it("keeps app-bar actions and the heading accessible", async () => {
    const goBack = jest.fn();
    const openHelp = jest.fn();
    await render(
      <ThemeProvider>
        <AppBar
          title="Report inbox"
          subtitle="Active reports"
          leading={<Button onPress={goBack}>Back</Button>}
          trailing={<Button onPress={openHelp}>Help</Button>}
        />
      </ThemeProvider>,
    );
    expect(
      screen.getByRole("header", { name: "Report inbox" }),
    ).toBeOnTheScreen();
    expect(screen.getByText("Active reports")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Back" }));
    await fireEvent.press(screen.getByRole("button", { name: "Help" }));
    expect(goBack).toHaveBeenCalledTimes(1);
    expect(openHelp).toHaveBeenCalledTimes(1);
  });

  it("maps physical safe-area edges to RTL padding and ignores excluded insets", async () => {
    await render(
      <SafeArea
        testID="safe"
        direction="rtl"
        edges={["top", "right", "bottom"]}
        insets={{ top: 22, right: 11, bottom: -2, left: 14 }}
        style={{ flex: 1 }}
      />,
    );
    expect(screen.getByTestId("safe")).toHaveStyle({
      direction: "rtl",
      flex: 1,
      paddingTop: 22,
      paddingBottom: 0,
      paddingStart: 11,
      paddingEnd: 0,
    });
  });

  it("keeps sheet and drawer controls clear of the system bars in a separate window", async () => {
    const insets = { top: 28, bottom: 48, left: 12, right: 6 };
    const { rerender } = await render(
      <ThemeProvider>
        <SafeArea insets={insets} edges={["top"]}>
          <BottomSheet defaultOpen>
            <BottomSheetContent testID="sheet" label="Actions">
              <Text>Cancel</Text>
            </BottomSheetContent>
          </BottomSheet>
        </SafeArea>
      </ThemeProvider>,
    );
    expect(screen.getByTestId("sheet")).toHaveStyle({
      paddingTop: 24,
      paddingBottom: 72,
      paddingStart: 36,
      paddingEnd: 30,
    });
    await rerender(
      <ThemeProvider>
        <SafeArea insets={{ ...insets, bottom: -1 }}>
          <Drawer defaultOpen>
            <DrawerContent testID="drawer" label="Menu" direction="rtl">
              <Text>Close</Text>
            </DrawerContent>
          </Drawer>
        </SafeArea>
      </ThemeProvider>,
    );
    expect(screen.getByTestId("drawer")).toHaveStyle({
      paddingTop: 52,
      paddingBottom: 24,
      paddingStart: 30,
      paddingEnd: 36,
    });
  });

  it("preserves taps in the keyboard viewport and uses a single inset adjustment", async () => {
    await render(
      <KeyboardAwareContainer
        testID="viewport"
        behavior="height"
        keyboardVerticalOffset={36}
      >
        <ThemeProvider>
          <Text>Review note</Text>
        </ThemeProvider>
      </KeyboardAwareContainer>,
    );
    expect(screen.getByTestId("viewport")).toHaveProp(
      "keyboardShouldPersistTaps",
      "handled",
    );
    expect(screen.getByTestId("viewport")).toHaveProp(
      "automaticallyAdjustKeyboardInsets",
      false,
    );
  });

  it("gives interactive list rows a name and prevents disabled activation", async () => {
    const open = jest.fn();
    await render(
      <ThemeProvider>
        <ListItem title="Delivery summary" description="Ready" onPress={open} />
        <ListItem title="Locked report" disabled onPress={open} />
        <ListItem title="Informational row" />
      </ThemeProvider>,
    );
    await fireEvent.press(
      screen.getByRole("button", { name: "Delivery summary, Ready" }),
    );
    const locked = screen.getByRole("button", { name: "Locked report" });
    expect(locked).toBeDisabled();
    await fireEvent.press(locked);
    expect(open).toHaveBeenCalledTimes(1);
    expect(
      screen.queryByRole("button", { name: "Informational row" }),
    ).toBeNull();
  });

  it("forwards native refresh and guards against a duplicate while refreshing", async () => {
    const refresh = jest.fn();
    const control = (refreshing: boolean) => (
      <ThemeProvider>
        <PullToRefresh
          testID="refresh"
          refreshing={refreshing}
          onRefresh={refresh}
        />
      </ThemeProvider>
    );
    const { rerender } = await render(control(false));
    await fireEvent(screen.getByTestId("refresh"), "refresh");
    expect(refresh).toHaveBeenCalledTimes(1);
    await rerender(control(true));
    await fireEvent(screen.getByTestId("refresh"), "refresh");
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("selects an enabled sheet action, then closes and supports cancellation", async () => {
    const select = jest.fn();
    await render(
      <ThemeProvider>
        <ActionSheet
          title="Inbox actions"
          triggerLabel="Open actions"
          items={[
            { id: "restore", label: "Restore report", disabled: true },
            { id: "archive", label: "Archive report", destructive: true },
          ]}
          onSelect={select}
        />
      </ThemeProvider>,
    );
    const trigger = screen.getByRole("button", { name: "Open actions" });
    await fireEvent.press(trigger);
    expect(
      screen.getByRole("button", { name: "Open actions", expanded: true }),
    ).toBeOnTheScreen();
    const restore = screen.getByRole("button", { name: "Restore report" });
    expect(restore).toBeDisabled();
    await fireEvent.press(restore);
    expect(select).not.toHaveBeenCalled();
    await fireEvent.press(
      screen.getByRole("button", { name: "Archive report" }),
    );
    expect(select).toHaveBeenCalledWith("archive");
    expect(
      screen.getByRole("button", { name: "Open actions", expanded: false }),
    ).toBeOnTheScreen();
    await fireEvent.press(trigger);
    await fireEvent.press(screen.getByRole("button", { name: "Cancel" }));
    expect(
      screen.getByRole("button", { name: "Open actions", expanded: false }),
    ).toBeOnTheScreen();
    expect(select).toHaveBeenCalledTimes(1);
  });

  it("provides an accessible non-gesture path to reveal, run and hide a row action", async () => {
    const archive = jest.fn();
    const change = jest.fn();
    await render(
      <ThemeProvider>
        <SwipeableRow
          label="Weekly report"
          action={{ label: "Archive", onPress: archive }}
          onOpenChange={change}
          direction="rtl"
        >
          <ListItem title="Weekly report" />
        </SwipeableRow>
      </ThemeProvider>,
    );
    const toggle = screen.getByRole("button", {
      name: "Actions, Weekly report",
    });
    expect(
      screen.getByRole("button", {
        name: "Actions, Weekly report",
        expanded: false,
      }),
    ).toBeOnTheScreen();
    expect(
      screen.queryByRole("button", { name: "Archive, Weekly report" }),
    ).toBeNull();
    await fireEvent.press(toggle);
    expect(
      screen.getByRole("button", {
        name: "Actions, Weekly report",
        expanded: true,
      }),
    ).toBeOnTheScreen();
    expect(change).toHaveBeenLastCalledWith(true);
    await fireEvent.press(
      screen.getByRole("button", { name: "Archive, Weekly report" }),
    );
    expect(archive).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole("button", {
        name: "Actions, Weekly report",
        expanded: false,
      }),
    ).toBeOnTheScreen();
    expect(change).toHaveBeenLastCalledWith(false);
  });

  it("reports requested swipe state changes while the controlled value stays authoritative", async () => {
    const change = jest.fn();
    const view = (open: boolean) => (
      <ThemeProvider>
        <SwipeableRow
          label="Delivery summary"
          open={open}
          onOpenChange={change}
          action={{ label: "Archive", onPress: jest.fn() }}
        >
          <ListItem title="Delivery summary" />
        </SwipeableRow>
      </ThemeProvider>
    );
    const { rerender } = await render(view(false));
    const toggle = screen.getByRole("button", {
      name: "Actions, Delivery summary",
    });
    await fireEvent.press(toggle);
    expect(change).toHaveBeenLastCalledWith(true);
    expect(
      screen.getByRole("button", {
        name: "Actions, Delivery summary",
        expanded: false,
      }),
    ).toBeOnTheScreen();
    await rerender(view(true));
    expect(
      screen.getByRole("button", {
        name: "Actions, Delivery summary",
        expanded: true,
      }),
    ).toBeOnTheScreen();
  });
});
