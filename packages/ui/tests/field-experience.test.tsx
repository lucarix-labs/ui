import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import {
  Checkbox,
  Radio,
  Switch,
  Input,
  Select,
  Textarea,
  ThemeProvider,
} from "../src/index.js";

it("makes checkbox, radio and switch labels clickable and reports booleans", async () => {
  const changed = vi.fn();
  const user = userEvent.setup();
  render(
    <>
      <Checkbox label="Remember" onCheckedChange={changed} />
      <Radio label="Daily" onCheckedChange={changed} />
      <Switch label="Notify" onCheckedChange={changed} />
    </>,
  );
  for (const label of ["Remember", "Daily", "Notify"]) {
    await user.click(screen.getByText(label));
    expect(screen.getByLabelText<HTMLInputElement>(label).checked).toBe(true);
  }
  expect(changed.mock.calls).toEqual([[true], [true], [true]]);
});

afterEach(cleanup);

it("labels inputs, links hints and errors, corrects on edit and resets on form reset", async () => {
  const user = userEvent.setup();
  const change = vi.fn(),
    blur = vi.fn();
  render(
    <form>
      <span id="other">Context</span>
      <Input
        label="Email"
        type="email"
        required
        labelPlacement="inside"
        helperText="Work address"
        messages={{ email: "Check email" }}
        onBlur={blur}
        aria-describedby="other"
        onValueChange={change}
        showCount
        maxLength={32}
      />
      <button type="reset">Reset</button>
    </form>,
  );
  await user.click(screen.getByText("Email"));
  const input = screen.getByRole<HTMLInputElement>("textbox", {
    name: "Email",
  });
  expect(document.activeElement).toBe(input);
  await user.type(input, "test");
  expect(screen.queryByRole("alert")).toBeNull();
  await user.tab();
  expect(blur).toHaveBeenCalledOnce();
  const alert = screen.getByRole("alert");
  expect(alert.textContent).toBe("Check email");
  expect(input.getAttribute("aria-describedby")?.split(" ")).toEqual([
    "other",
    screen.getByText("Work address").id,
    alert.id,
    screen.getByText("4 / 32").id,
  ]);
  expect(input.getAttribute("aria-invalid")).toBe("true");
  await user.type(input, "@company.com");
  expect(screen.queryByRole("alert")).toBeNull();
  expect(change).toHaveBeenLastCalledWith("test@company.com");
  await user.click(screen.getByRole("button", { name: "Reset" }));
  expect(input.value).toBe("");
  expect(screen.getByText("0 / 32")).toBeTruthy();
  expect(screen.queryByRole("alert")).toBeNull();
});
it("preserves field identity on placement changes and supports manual or custom validation", () => {
  const { rerender } = render(
    <Textarea
      label="Notes"
      validateOn="change"
      validate={(value) => (value === "x" ? "Too short" : undefined)}
    />,
  );
  const field = screen.getByRole<HTMLTextAreaElement>("textbox");
  fireEvent.change(field, { target: { value: "x" } });
  expect(screen.getByRole("alert").textContent).toBe("Too short");
  expect(field.checkValidity()).toBe(false);
  rerender(
    <Textarea
      label="Notes"
      labelPlacement="inside"
      validateOn="manual"
      required
      error="Server error"
    />,
  );
  expect(screen.getByRole("textbox")).toBe(field);
  expect(field.value).toBe("x");
  expect(field.validity.customError).toBe(false);
  expect(screen.getByRole("alert").textContent).toBe("Server error");
});
const options = [
  { label: "Design", value: "design" },
  { label: "Archived", value: "old", disabled: true },
  { label: "Engineering", value: "eng" },
  { label: "Support", value: "help" },
];
it("navigates search and pages by keyboard, skips disabled entries, clears and submits a value", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  const { container } = render(
    <ThemeProvider>
      <form>
        <Select
          name="team"
          label="Team"
          defaultValue="design"
          options={options}
          searchable
          clearable
          pageSize={2}
          onValueChange={change}
        />
        <button type="reset">Reset</button>
      </form>
    </ThemeProvider>,
  );
  const trigger = screen.getByRole("combobox", { name: "Team" });
  await user.click(trigger);
  const search = await screen.findByRole("combobox", { name: "Search team" });
  await waitFor(() => expect(document.activeElement).toBe(search));
  await user.keyboard("{ArrowDown}");
  expect(
    document.getElementById(search.getAttribute("aria-activedescendant")!)
      ?.textContent,
  ).toBe("Design");
  await user.keyboard("{PageDown}");
  expect(screen.getByText("Page 2 of 2")).toBeTruthy();
  await user.type(search, "supp");
  await user.keyboard("{Enter}");
  expect(trigger.textContent).toBe("Support");
  expect(change).toHaveBeenCalledWith("help");
  const data = () => new FormData(container.querySelector("form")!).get("team");
  expect(data()).toBe("help");
  await user.click(trigger);
  await user.click(screen.getByText("Clear selection"));
  expect(data()).toBe("");
  await user.click(screen.getByText("Reset"));
  expect(data()).toBe("design");
});
it("keeps the selected label across remote pages and retries failed requests", async () => {
  const user = userEvent.setup();
  const load = vi
    .fn()
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce({ options: options.slice(0, 2), total: 4 })
    .mockResolvedValueOnce({ options: options.slice(2), total: 4 });
  render(
    <ThemeProvider>
      <Select label="Teams" options={[]} loadOptions={load} pageSize={2} />
    </ThemeProvider>,
  );
  const trigger = screen.getByRole("combobox");
  await user.click(trigger);
  await user.click(await screen.findByText("Retry"));
  await user.click(await screen.findByText("Next"));
  await user.click(await screen.findByRole("option", { name: "Support" }));
  expect(trigger.textContent).toBe("Support");
});
