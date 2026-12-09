import axe from "axe-core";
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ThemeProvider,
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "../src/index.js";

afterEach(cleanup);

describe("foundation interactions", () => {
  it("labels a themed dialog, restores trigger focus and closes with Escape", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider
        mode="dark"
        dir="rtl"
        overrides={{ dark: { colors: { surface: "#123456" } } }}
      >
        <Dialog>
          <DialogTrigger asChild>
            <Button>Open settings</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle>Settings</DialogTitle>
            <DialogDescription>
              Choose how alerts are delivered.
            </DialogDescription>
            <DialogClose asChild>
              <Button>Done</Button>
            </DialogClose>
          </DialogContent>
        </Dialog>
      </ThemeProvider>,
    );
    const trigger = screen.getByRole("button", { name: "Open settings" });
    await user.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Settings" });
    expect(dialog.parentElement?.dir).toBe("rtl");
    expect(
      dialog.parentElement?.style.getPropertyValue("--lucarix-color-surface"),
    ).toBe("#123456");
    expect(dialog.getAttribute("aria-describedby")).toBe(
      within(dialog).getByText("Choose how alerts are delivered.").id,
    );
    expect(document.activeElement).toBe(
      within(dialog).getByRole("button", { name: "Done" }),
    );
    const result = await axe.run(dialog, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(result.violations.map((item) => item.id)).toEqual([]);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });

  it("uses RTL arrow navigation and exposes the active tab panel", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider dir="rtl">
        <Tabs defaultValue="a">
          <TabsList aria-label="Workspace settings">
            <TabsTrigger value="a">General</TabsTrigger>
            <TabsTrigger value="b" disabled>
              Billing
            </TabsTrigger>
            <TabsTrigger value="c">Logs</TabsTrigger>
          </TabsList>
          <TabsContent value="a">General settings</TabsContent>
          <TabsContent value="b">Billing settings</TabsContent>
          <TabsContent value="c">Activity log</TabsContent>
        </Tabs>
      </ThemeProvider>,
    );
    const a = screen.getByRole("tab", { name: "General" });
    const c = screen.getByRole("tab", { name: "Logs" });
    a.focus();
    await user.keyboard("{ArrowLeft}");
    await waitFor(() => expect(document.activeElement).toBe(c));
    expect(c.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel", { name: "Logs" }).textContent).toBe(
      "Activity log",
    );
  });

  it("navigates accordion headings and collapses previous selections", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <Accordion type="single" defaultValue="sync" collapsible>
          <AccordionItem value="sync">
            <AccordionHeader>
              <AccordionTrigger>Sync</AccordionTrigger>
            </AccordionHeader>
            <AccordionContent>Changes sync automatically.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="archive">
            <AccordionHeader>
              <AccordionTrigger>Archive</AccordionTrigger>
            </AccordionHeader>
            <AccordionContent>Keep records for 30 days.</AccordionContent>
          </AccordionItem>
        </Accordion>
      </ThemeProvider>,
    );
    const first = screen.getByRole("button", { name: "Sync" });
    const second = screen.getByRole("button", { name: "Archive" });
    first.focus();
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(second);
    await user.keyboard("{Enter}");
    expect(first.getAttribute("aria-expanded")).toBe("false");
    expect(second.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("Keep records for 30 days.")).toBeDefined();
  });

  it("renders a scoped actionable toast and dismisses it", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const undo = vi.fn();
    render(
      <ThemeProvider mode="dark">
        <ToastProvider duration={Infinity}>
          <Toast defaultOpen tone="success" onOpenChange={onOpenChange}>
            <ToastTitle>Settings saved</ToastTitle>
            <ToastDescription>Notifications are enabled.</ToastDescription>
            <ToastAction altText="Undo notification changes" onClick={undo}>
              Undo
            </ToastAction>
            <ToastClose>Dismiss</ToastClose>
          </Toast>
          <ToastViewport label="Notifications ({hotkey})" />
        </ToastProvider>
      </ThemeProvider>,
    );
    const close = await screen.findByRole("button", { name: "Dismiss" });
    expect(
      close.closest("[data-lucarix-theme]")?.getAttribute("data-lucarix-theme"),
    ).toBe("dark");
    expect(screen.getByText("Notifications are enabled.")).toBeDefined();
    expect(screen.getByRole("button", { name: "Undo" })).toBeDefined();
    close.focus();
    await user.keyboard("{Enter}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
