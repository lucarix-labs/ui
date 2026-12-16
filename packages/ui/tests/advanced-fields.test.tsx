import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup,
} from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { it, expect, vi, afterEach } from "vitest";
import {
  CurrencyInput,
  PercentageInput,
  Select,
  PasswordInput,
  PhoneInput,
  OtpInput,
  DateRangePicker,
  MultiSelect,
  ThemeProvider,
  FormErrorSummary,
} from "../src/index.js";
afterEach(cleanup);
it("formats on blur and submits exact values, then restores uncontrolled defaults", async () => {
  const done = vi.fn();
  const { container } = render(
    <ThemeProvider>
      <form>
        <CurrencyInput name="amount" label="Amount" defaultValue="5" />
        <PhoneInput name="phone" callingCode="+91" label="Phone" />
        <OtpInput label="Code" name="code" length={4} onComplete={done} />
        <PasswordInput label="Passcode" />
      </form>
    </ThemeProvider>,
  );
  const amount = screen.getByLabelText("Amount") as HTMLInputElement;
  fireEvent.focus(amount);
  fireEvent.change(amount, { target: { value: "123456.78" } });
  fireEvent.blur(amount);
  expect(amount.value).toBe("₹1,23,456.78");
  fireEvent.change(screen.getByLabelText("Phone"), {
    target: { value: "98888 88888" },
  });
  fireEvent.change(screen.getByLabelText("Code"), {
    target: { value: "03-21" },
  });
  expect(done).toHaveBeenCalledWith("0321");
  fireEvent.click(screen.getByRole("button", { name: "Show Passcode" }));
  expect(screen.getByLabelText("Passcode").getAttribute("type")).toBe("text");
  const form = container.querySelector("form")!;
  expect(Object.fromEntries(new FormData(form))).toEqual({
    amount: "123456.78",
    phone: "+919888888888",
    code: "0321",
  });
  form.reset();
  await waitFor(() => expect(amount.value).toBe("₹5.00"));
  expect(screen.getByLabelText("Passcode").getAttribute("type")).toBe(
    "password",
  );
});
it("selects across pages without closing and removes a chip", async () => {
  const user = userEvent.setup();
  const focus = vi.fn();
  const { container } = render(
    <ThemeProvider>
      <form>
        <MultiSelect
          name="tags"
          label="Tags"
          searchable
          pageSize={1}
          options={["A", "B"].map((label) => ({ label, value: label }))}
        />
        <FormErrorSummary
          items={[{ name: "tags", message: "Check tags", focus }]}
        />
      </form>
    </ThemeProvider>,
  );
  await user.click(screen.getByText("Check tags"));
  expect(focus).toHaveBeenCalledOnce();
  await user.click(screen.getByRole("combobox", { name: "Tags" }));
  await user.keyboard("{Enter}{PageDown}{Enter}");
  await user.click(screen.getByRole("button", { name: "Done" }));
  expect(new FormData(container.querySelector("form")!).getAll("tags")).toEqual(
    ["A", "B"],
  );
  await user.click(screen.getByRole("button", { name: "Remove A" }));
  expect(new FormData(container.querySelector("form")!).getAll("tags")).toEqual(
    ["B"],
  );
});

it("submits a range, prevents reversed dates and clears on demand", async () => {
  const user = userEvent.setup();
  const { container } = render(
    <ThemeProvider>
      <form>
        <DateRangePicker
          label="Dates"
          locale="en-US"
          defaultMonth="2026-12-01"
          clearable
          startName="from"
          endName="to"
        />
      </form>
    </ThemeProvider>,
  );
  const data = () =>
    Object.fromEntries(new FormData(container.querySelector("form")!));
  await user.click(screen.getByRole("button", { name: /Start date/ }));
  await user.click(screen.getByLabelText(/December 12, 2026/));
  await user.click(screen.getByRole("button", { name: /End date/ }));
  expect(
    screen.getByLabelText(/December 11, 2026/).hasAttribute("disabled"),
  ).toBe(true);
  await user.click(screen.getByLabelText(/December 15, 2026/));
  expect(data()).toEqual({ from: "2026-12-12", to: "2026-12-15" });
  await user.click(screen.getByText("Clear dates"));
  expect(data()).toEqual({ from: "", to: "" });
});

it("submits decimal points and national numbers as canonical strings", async () => {
  const { container } = render(
    <ThemeProvider>
      <form>
        <PercentageInput name="rate" label="Rate" locale="de-DE" />
        <PhoneInput name="number" label="Number" country="GB" />
      </form>
    </ThemeProvider>,
  );
  const input = screen.getByLabelText("Rate") as HTMLInputElement;
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: "12,5" } });
  fireEvent.blur(input);
  expect(input.value).toMatch(/12,50\s*%/);
  fireEvent.change(screen.getByLabelText("Number"), {
    target: { value: "020 7946 0018" },
  });
  expect(
    Object.fromEntries(new FormData(container.querySelector("form")!)),
  ).toEqual({ rate: "12.5", number: "+442079460018" });
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: "120" } });
  fireEvent.blur(input);
  expect(
    screen.getByText("Enter a percentage between 0 and 100."),
  ).toBeTruthy();
});
it("windows a large directory and keeps keyboard targets in the accessibility tree", async () => {
  const change = vi.fn();
  const options = Array.from({ length: 10000 }, (_, i) => ({
    label: "Team " + i,
    value: String(i),
    disabled: i === 9999,
  }));
  render(
    <ThemeProvider>
      <Select label="Directory" options={options} onValueChange={change} />
    </ThemeProvider>,
  );
  await userEvent.setup().click(screen.getByRole("combobox"));
  const list = screen.getByRole("listbox");
  expect(screen.getAllByRole("option").length).toBeLessThan(30);
  fireEvent.scroll(list, { target: { scrollTop: 48000 } });
  expect(screen.getByText("Team 1000")).toBeTruthy();
  fireEvent.keyDown(list, { key: "End" });
  const last = document.getElementById(
    list.getAttribute("aria-activedescendant")!,
  );
  expect(last?.getAttribute("aria-posinset")).toBe("9999");
  expect(last?.getAttribute("aria-setsize")).toBe("10000");
  fireEvent.keyDown(list, { key: "Enter" });
  expect(change).toHaveBeenCalledWith("9998");
});
it("pages a remote multi-select without losing selected labels", async () => {
  const user = userEvent.setup();
  render(
    <ThemeProvider>
      <MultiSelect
        label="Groups"
        options={[]}
        virtualized
        nextLabel="More"
        loadOptions={async ({ cursor }) => ({
          options: cursor
            ? [{ label: "Second", value: "b" }]
            : [{ label: "First", value: "a" }],
          nextCursor: cursor ? null : "opaque",
        })}
      />
    </ThemeProvider>,
  );
  await user.click(screen.getByRole("combobox"));
  await user.click(await screen.findByText("First"));
  await user.click(screen.getByText("More"));
  await user.click(await screen.findByText("Second"));
  await user.click(screen.getByText("Done"));
  expect(screen.getByLabelText("Remove First")).toBeTruthy();
  expect(screen.getByLabelText("Remove Second")).toBeTruthy();
});
