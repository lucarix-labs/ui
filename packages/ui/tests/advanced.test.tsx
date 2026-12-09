import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
  waitFor,
} from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Button,
  CommandPalette,
  DataGrid,
  DragAndDrop,
  FeatureComparison,
  ImageGallery,
  NotificationCenter,
  PricingTable,
  ResizablePanel,
  SplitPane,
  TreeView,
  VirtualList,
} from "../src/index.js";

afterEach(cleanup);

describe("advanced data and workflow components", () => {
  it("sorts numerically, tracks mixed selection, and resets pagination when filtering", async () => {
    const user = userEvent.setup();
    const rows = [
      { id: "a", count: 20 },
      { id: "b", count: 3 },
      { id: "c", count: 10 },
    ];
    const change = vi.fn();
    const grid = (query: string) => (
      <DataGrid
        caption="Reports"
        rows={rows}
        columns={[{ id: "count", label: "Count", value: (row) => row.count }]}
        getRowId={(row) => row.id}
        selectable
        pageSize={2}
        query={query}
        onSelectionChange={change}
      />
    );
    const { rerender } = render(grid(""));
    await user.click(screen.getByRole("button", { name: "Count" }));
    expect(
      screen
        .getByRole("columnheader", { name: "Count" })
        .getAttribute("aria-sort"),
    ).toBe("ascending");
    expect(
      screen
        .getAllByRole("cell")
        .map((cell) => cell.textContent)
        .filter(Boolean),
    ).toEqual(["3", "10"]);
    await user.click(screen.getByRole("checkbox", { name: "Select b" }));
    const all = screen.getByRole<HTMLInputElement>("checkbox", {
      name: "Select rows on this page",
    });
    expect(all.indeterminate).toBe(true);
    await user.click(all);
    expect(change).toHaveBeenLastCalledWith(["b", "c"]);
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("cell", { name: "20" })).toBeTruthy();
    rerender(grid("10"));
    expect(screen.getByRole("cell", { name: "10" })).toBeTruthy();
    rerender(grid(""));
    expect(screen.queryByRole("cell", { name: "20" })).toBeNull();
    rerender(grid("missing"));
    expect(screen.getByText("No matching rows.")).toBeTruthy();
  });

  it("windows rows and exposes their full list positions when scrolling", () => {
    const rows = Array.from({ length: 10000 }, (_, index) => index + 1);
    render(
      <VirtualList
        label="History"
        items={rows}
        height={120}
        rowHeight={30}
        overscan={2}
        getKey={(row) => row}
        renderItem={(row) => `Event ${row}`}
      />,
    );
    const list = screen.getByRole("region", { name: "History" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(6);
    fireEvent.scroll(list, { target: { scrollTop: 9000 } });
    expect(within(list).getAllByRole("listitem")).toHaveLength(8);
    expect(screen.getByText("Event 301").getAttribute("aria-posinset")).toBe(
      "301",
    );
    expect(screen.getByText("Event 301").getAttribute("aria-setsize")).toBe(
      "10000",
    );
    expect(screen.queryByText("Event 1")).toBeNull();
  });

  it("filters commands by keyword, skips disabled commands, and restores modal focus", async () => {
    const user = userEvent.setup();
    const select = vi.fn();
    render(
      <CommandPalette
        trigger={<Button>Run a command</Button>}
        onSelect={select}
        commands={[
          {
            id: "locked",
            label: "Archive report",
            disabled: true,
            keywords: ["csv"],
          },
          { id: "export", label: "Export report", keywords: ["csv"] },
          { id: "print", label: "Print report", keywords: ["csv"] },
        ]}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Run a command" });
    await user.click(trigger);
    const query = await screen.findByRole("combobox", {
      name: "Search commands",
    });
    await user.type(query, "missing");
    expect(screen.getByRole("status").textContent).toContain(
      "No matching commands",
    );
    await user.clear(query);
    await user.type(query, "csv");
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(select).toHaveBeenCalledExactlyOnceWith("export");
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("roves through the tree, expands a branch and returns to its parent", async () => {
    const user = userEvent.setup();
    render(
      <TreeView
        label="Folders"
        nodes={[
          {
            id: "root",
            label: "Reports",
            children: [{ id: "daily", label: "Daily" }],
          },
          { id: "images", label: "Images" },
        ]}
      />,
    );
    await user.tab();
    const branch = screen.getByRole("treeitem", { name: "Reports" });
    expect(document.activeElement).toBe(branch);
    expect(branch.getAttribute("aria-expanded")).toBe("false");
    await user.keyboard("{ArrowRight}{ArrowRight}{Enter}");
    const daily = screen.getByRole("treeitem", { name: "Daily" });
    expect(document.activeElement).toBe(daily);
    expect(daily.getAttribute("aria-selected")).toBe("true");
    await user.keyboard("{ArrowLeft}{ArrowLeft}{End}");
    expect(branch.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(
      screen.getByRole("treeitem", { name: "Images" }),
    );
  });

  it("moves an item by select and keeps focus on its destination control", async () => {
    const user = userEvent.setup();
    const targets = [
      { id: "queue", label: "Queued" },
      { id: "done", label: "Done" },
    ];
    function Example() {
      const [targetId, setTargetId] = useState("queue");
      return (
        <DragAndDrop
          label="Assignments"
          targets={targets}
          items={[{ id: "draft", label: "Draft report", targetId }]}
          onMove={(_, destination) => setTargetId(destination)}
        />
      );
    }
    render(<Example />);
    const control = screen.getByRole("combobox", { name: "Move Draft report" });
    control.focus();
    await user.selectOptions(control, "done");
    const done = screen.getByRole("region", { name: "Done" });
    const movedControl = within(done).getByRole("combobox");
    expect(document.activeElement).toBe(movedControl);
    expect(screen.getByRole("status").textContent).toBe(
      "Draft report moved to Done.",
    );
  });
});

describe("advanced media, layout, and SaaS components", () => {
  it("switches gallery images and restores focus to the clicked thumbnail", async () => {
    const user = userEvent.setup();
    render(
      <ImageGallery
        label="Gallery"
        images={[
          { id: "one", src: "/moon.jpg", alt: "Moon", caption: "Moon photo" },
          { id: "two", src: "/mars.jpg", alt: "Mars" },
        ]}
      />,
    );
    const thumbnail = screen.getByRole("button", { name: "Moon photo" });
    expect(screen.getByRole("button", { name: "View Mars" })).toBeTruthy();
    await user.click(thumbnail);
    const dialog = await screen.findByRole("dialog", { name: "Gallery" });
    expect(within(dialog).getByRole("img", { name: "Moon" })).toBeTruthy();
    await user.click(
      within(dialog).getByRole("button", { name: "Next image" }),
    );
    expect(within(dialog).getByRole("img", { name: "Mars" })).toBeTruthy();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(document.activeElement).toBe(thumbnail));
  });

  it("clamps split resizing and respects vertical panel keyboard controls", async () => {
    const user = userEvent.setup();
    const resize = vi.fn();
    render(
      <>
        <SplitPane
          label="Resize navigation"
          primary="Files"
          secondary="Detail"
          min={25}
          max={65}
        />
        <ResizablePanel
          label="Resize detail"
          orientation="vertical"
          defaultSize={200}
          onSizeChange={resize}
        >
          Detail
        </ResizablePanel>
      </>,
    );
    const split = screen.getByRole("separator", { name: "Resize navigation" });
    await user.tab();
    await user.keyboard("{Home}{ArrowLeft}");
    expect(split.getAttribute("aria-valuenow")).toBe("25");
    await user.keyboard("{End}");
    expect(split.getAttribute("aria-valuenow")).toBe("65");
    await user.tab();
    const panel = screen.getByRole("separator", { name: "Resize detail" });
    expect(panel.getAttribute("aria-orientation")).toBe("horizontal");
    await user.keyboard("{ArrowDown}");
    expect(resize).toHaveBeenCalledExactlyOnceWith(210);
  });

  it("exposes plan actions and spells out comparison values", async () => {
    const user = userEvent.setup();
    const choose = vi.fn();
    render(
      <>
        <PricingTable
          label="Pricing"
          plans={[
            {
              id: "team",
              name: "Team",
              price: "$24",
              features: ["CSV export"],
            },
          ]}
          onSelect={choose}
        />
        <FeatureComparison
          caption="Comparison"
          columns={[{ id: "team", label: "Team" }]}
          features={[
            { id: "csv", label: "CSV export", values: { team: true } },
          ]}
        />
      </>,
    );
    await user.click(screen.getByRole("button", { name: "Choose Team" }));
    expect(choose).toHaveBeenCalledExactlyOnceWith("team");
    expect(screen.getByRole("cell", { name: "Included" })).toBeTruthy();
  });

  it("updates unread counts from controlled notification state", async () => {
    const user = userEvent.setup();
    function Example() {
      const [read, setRead] = useState(false);
      return (
        <NotificationCenter
          notifications={[{ id: "weekly", title: "Weekly report", read }]}
          onRead={() => setRead(true)}
        />
      );
    }
    render(<Example />);
    await user.click(
      screen.getByRole("button", { name: "Notifications, 1 unread" }),
    );
    const dialog = await screen.findByRole("dialog", { name: "Notifications" });
    await user.click(
      within(dialog).getByRole("button", { name: "Mark read: Weekly report" }),
    );
    expect(
      screen.getByRole("button", { name: "Notifications, 0 unread" }),
    ).toBeTruthy();
    expect(
      within(dialog).queryByRole("button", {
        name: "Mark read: Weekly report",
      }),
    ).toBeNull();
  });
});
