import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Calendar,
  DatePicker,
  FileUpload,
  Grid,
  Pagination,
  SearchInput,
  Slider,
  Stepper,
  Table,
  ThemeProvider,
} from "../src/index.js";

afterEach(cleanup);

describe("extended fields and collections", () => {
  it("clears a search and returns focus to the search field", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(
      <form>
        <SearchInput
          aria-label="Find reports"
          defaultValue="Weekly"
          onValueChange={change}
        />
        <button type="reset">Restore defaults</button>
      </form>,
    );
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    const field = screen.getByRole<HTMLInputElement>("searchbox", {
      name: "Find reports",
    });
    expect(field.value).toBe("");
    expect(document.activeElement).toBe(field);
    expect(change).toHaveBeenCalledWith("");
    await user.click(screen.getByRole("button", { name: "Restore defaults" }));
    expect(field.value).toBe("Weekly");
  });

  it("keeps range and file selections available as form values", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    const files = vi.fn();
    const { container } = render(
      <form>
        <Slider
          name="frequency"
          aria-label="Frequency"
          min={1}
          max={10}
          defaultValue={3}
          onValueChange={change}
        />
        <FileUpload
          name="notes"
          aria-label="Upload notes"
          accept=".txt"
          onFilesChange={files}
        />
      </form>,
    );
    fireEvent.change(screen.getByRole("slider"), { target: { value: "5" } });
    expect(change).toHaveBeenCalledWith(5);
    expect(
      new FormData(container.querySelector("form")!).get("frequency"),
    ).toBe("5");
    const selected = new File(["Weekly"], "notes.txt", { type: "text/plain" });
    await user.upload(screen.getByLabelText("Upload notes"), selected);
    expect(files).toHaveBeenCalledWith([selected]);
  });

  it("bounds large pagination lists and supports controlled updates", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    const { rerender } = render(
      <Pagination totalPages={1000} page={500} onPageChange={change} />,
    );
    const nav = screen.getByRole("navigation", { name: "Pagination" });
    expect(within(nav).getAllByRole("button")).toHaveLength(9);
    const next = within(nav).getByRole("button", { name: "Next" });
    await user.click(next);
    expect(change).toHaveBeenCalledWith(501);
    expect(
      within(nav)
        .getByRole("button", { name: "Page 500" })
        .getAttribute("aria-current"),
    ).toBe("page");
    rerender(<Pagination totalPages={1000} page={1000} />);
    expect(
      within(nav).getByRole<HTMLButtonElement>("button", { name: "Next" })
        .disabled,
    ).toBe(true);
  });

  it("uses semantic table markup and exposes the current step", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(
      <Grid columns={2}>
        <Table scrollLabel="Scrollable prices">
          <caption>Prices</caption>
          <tbody>
            <tr>
              <th scope="row">Standard</th>
              <td>100</td>
            </tr>
          </tbody>
        </Table>
        <Stepper
          aria-label="Setup"
          currentStep="review"
          steps={[
            { id: "setup", label: "Setup" },
            { id: "review", label: "Review" },
          ]}
          onStepChange={change}
        />
      </Grid>,
    );
    expect(
      screen.getByRole("region", { name: "Scrollable prices" }).tabIndex,
    ).toBe(0);
    expect(screen.getByRole("table", { name: "Prices" })).toBeTruthy();
    expect(
      screen
        .getByRole("button", { name: "Review" })
        .closest("li")
        ?.getAttribute("aria-current"),
    ).toBe("step");
    await user.click(screen.getByRole("button", { name: "Setup" }));
    expect(change).toHaveBeenCalledWith("setup");
  });
});

describe("date-only controls", () => {
  it("renders a stable server calendar when given an initial month", () => {
    const markup = renderToString(<Calendar defaultMonth="2024-02-01" />);
    expect(markup).toContain("February 2024");
    expect(markup).not.toContain('aria-current="date"');
    expect(renderToString(<Calendar />)).toContain('aria-busy="true"');
  });
  it("keeps keyboard focus across a leap-day month boundary and respects limits", async () => {
    const user = userEvent.setup();
    const select = vi.fn();
    render(
      <Calendar
        defaultValue="2024-01-31"
        min="2024-01-29"
        max="2024-02-29"
        onValueChange={select}
      />,
    );
    const jan31 = screen.getByRole("button", {
      name: "Wednesday, January 31, 2024",
    });
    jan31.focus();
    await user.keyboard("{PageDown}");
    const feb29 = screen.getByRole("button", {
      name: "Thursday, February 29, 2024",
    });
    expect(document.activeElement).toBe(feb29);
    await user.keyboard("{ArrowRight}{Enter}");
    expect(select).toHaveBeenCalledWith("2024-02-29");
    expect(feb29.closest("td")?.getAttribute("aria-selected")).toBe("true");
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Next month" })
        .disabled,
    ).toBe(true);
  });

  it("uses the selected day in a form and closes the date picker on selection", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ThemeProvider>
        <form>
          <DatePicker
            label="Delivery date"
            name="date"
            defaultValue="2024-02-29"
          />
        </form>
      </ThemeProvider>,
    );
    await user.click(screen.getByRole("button", { name: /Delivery date/ }));
    const dialog = await screen.findByRole("dialog", { name: "Delivery date" });
    await user.click(
      within(dialog).getByRole("button", {
        name: "Wednesday, February 28, 2024",
      }),
    );
    expect(screen.queryByRole("dialog", { name: "Delivery date" })).toBeNull();
    expect(new FormData(container.querySelector("form")!).get("date")).toBe(
      "2024-02-28",
    );
  });
});
