import { fireEvent, render, screen } from "@testing-library/react-native";
import {
  CurrencyInput,
  PercentageInput,
  Select,
  PhoneInput,
  OtpInput,
  PasswordInput,
  ThemeProvider,
  MultiSelect,
  DateRangePicker,
  FormErrorSummary,
} from "../src/index";
it("formats amounts, normalizes input, reveals passwords and routes summary presses", async () => {
  const code = jest.fn(),
    phone = jest.fn(),
    focus = jest.fn();
  await render(
    <ThemeProvider>
      <CurrencyInput label="Budget" />
      <OtpInput length={4} label="Code" onComplete={code} />
      <PhoneInput label="Phone" callingCode="+91" onValueChange={phone} />
      <PasswordInput label="Password" />
      <DateRangePicker label="Dates" />
      <FormErrorSummary
        items={[{ name: "phone", message: "Fix number", focus }]}
      />
    </ThemeProvider>,
  );
  const budget = screen.getByLabelText("Budget");
  await fireEvent(budget, "focus");
  await fireEvent.changeText(budget, "1250");
  await fireEvent(budget, "blur");
  expect(screen.getByDisplayValue("₹1,250.00")).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText("Code"), "0-122");
  expect(code).toHaveBeenCalledWith("0122");
  await fireEvent.changeText(screen.getByLabelText("Phone"), "99999 88888");
  expect(phone).toHaveBeenCalledWith("+919999988888");
  await fireEvent.press(screen.getByLabelText("Show Password"));
  expect(screen.getByLabelText("Password").props.secureTextEntry).toBe(false);
  await fireEvent.press(screen.getByText("Fix number"));
  expect(focus).toHaveBeenCalled();
  expect(screen.getByText("End date")).toBeTruthy();
});
it("leaves the sheet open for multiple choices and labels the chips", async () => {
  const changed = jest.fn();
  await render(
    <ThemeProvider>
      <MultiSelect
        label="Teams"
        options={["One", "Two"].map((label) => ({ label, value: label }))}
        searchable
        onValueChange={changed}
      />
    </ThemeProvider>,
  );
  await fireEvent.press(screen.getByLabelText("Teams"));
  await fireEvent.press(screen.getByText("One"));
  await fireEvent.press(screen.getByText("Two"));
  expect(changed).toHaveBeenLastCalledWith(["One", "Two"]);
  await fireEvent.press(screen.getByText("Done"));
  await fireEvent.press(screen.getByLabelText("Remove One"));
  expect(changed).toHaveBeenLastCalledWith(["Two"]);
});

it("selects a bounded range and clears both ends", async () => {
  const change = jest.fn();
  await render(
    <ThemeProvider>
      <DateRangePicker
        label="Dates"
        locale="en-US"
        defaultMonth="2026-12-01"
        clearable
        onValueChange={change}
      />
    </ThemeProvider>,
  );
  await fireEvent.press(screen.getByLabelText(/Start date, Choose a date/));
  await fireEvent.press(screen.getByLabelText(/December 12, 2026/));
  await fireEvent.press(screen.getByLabelText(/End date, Choose a date/));
  expect(
    screen.getByLabelText(/December 11, 2026/).props.accessibilityState
      .disabled,
  ).toBe(true);
  await fireEvent.press(screen.getByLabelText(/December 15, 2026/));
  expect(change).toHaveBeenLastCalledWith({
    start: "2026-12-12",
    end: "2026-12-15",
  });
  await fireEvent.press(screen.getByText("Clear dates"));
  expect(change).toHaveBeenLastCalledWith({ start: null, end: null });
});

it("edits percentage points, applies country rules and virtualizes long lists", async () => {
  const phone = jest.fn();
  const choose = jest.fn();
  await render(
    <ThemeProvider>
      <PercentageInput label="Rate" fractionDigits={1} />
      <PhoneInput label="Number" country="GB" onValueChange={phone} />
      <Select
        label="Directory"
        options={Array.from({ length: 1000 }, (_, i) => ({
          label: "Person " + i,
          value: String(i),
        }))}
        onValueChange={choose}
      />
    </ThemeProvider>,
  );
  const rate = screen.getByLabelText("Rate");
  await fireEvent(rate, "focus");
  await fireEvent.changeText(rate, "12.5");
  await fireEvent(rate, "blur");
  expect(screen.getByDisplayValue("12.5%")).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText("Number"), "020 7946 0018");
  expect(phone).toHaveBeenCalledWith("+442079460018");
  await fireEvent.press(screen.getByLabelText("Directory"));
  expect(screen.queryByText("Person 999")).toBeNull();
  await fireEvent.press(screen.getByText("Person 1"));
  expect(choose).toHaveBeenCalledWith("1");
});
