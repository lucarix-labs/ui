import { fireEvent, render, screen } from "@testing-library/react-native";
import {
  CurrencyInput,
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
