import { fireEvent, render, screen } from "@testing-library/react-native";
import { Input, Select, Switch, ThemeProvider, Textarea } from "../src/index";

it("exposes the switch label and updates the value", async () => {
  const changed = jest.fn();
  await render(
    <ThemeProvider>
      <Switch label="Summary" accentColor="#855B08" onValueChange={changed} />
    </ThemeProvider>,
  );
  await fireEvent(
    screen.getByRole("switch", { name: "Summary" }),
    "valueChange",
    true,
  );
  expect(changed).toHaveBeenCalledWith(true);
});

it("uses email keyboard defaults and announces inline errors after blur", async () => {
  const change = jest.fn();
  await render(
    <ThemeProvider>
      <Input
        label="Work email"
        labelPlacement="inside"
        type="email"
        required
        helperText="Company address"
        onValueChange={change}
      />
    </ThemeProvider>,
  );
  const email = screen.getByLabelText("Work email");
  expect(email.props.keyboardType).toBe("email-address");
  expect(email.props.accessibilityHint).toContain("Required");
  expect(screen.queryByRole("button", { name: "Work email" })).toBeNull();
  expect(email.props.autoCapitalize).toBe("none");
  await fireEvent.changeText(email, "bad");
  expect(screen.queryByRole("alert")).toBeNull();
  await fireEvent(email, "blur");
  expect(screen.getByRole("alert")).toHaveTextContent(/Enter an email/);
  expect(screen.getByLabelText("Work email").props.accessibilityHint).toContain(
    "Company address",
  );
  await fireEvent.changeText(email, "team@example.com");
  expect(change).toHaveBeenLastCalledWith("team@example.com");
  expect(screen.queryByRole("alert")).toBeNull();
});
it("counts multiline input and leaves manual validation to the form", async () => {
  await render(
    <ThemeProvider>
      <Textarea
        label="Notes"
        showCount
        maxLength={30}
        validateOn="manual"
        minLength={4}
      />
    </ThemeProvider>,
  );
  const notes = screen.getByLabelText("Notes");
  await fireEvent.changeText(notes, "ok");
  await fireEvent(notes, "blur");
  expect(screen.getByText("2 / 30")).toBeOnTheScreen();
  expect(screen.queryByRole("alert")).toBeNull();
});
it("filters aliases, changes pages and clears a native selection", async () => {
  const changed = jest.fn();
  const options = [
    { label: "Chennai", value: "in", keywords: ["Madras"] },
    { label: "Oslo", value: "no" },
  ];
  await render(
    <ThemeProvider>
      <Select
        label="Office"
        labelPlacement="inside"
        options={options}
        pageSize={1}
        searchable
        clearable
        onValueChange={changed}
      />
    </ThemeProvider>,
  );
  const trigger = () => screen.getByRole("combobox", { name: "Office" });
  await fireEvent.press(trigger());
  await fireEvent.press(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByRole("radio", { name: "Oslo" })).toBeOnTheScreen();
  await fireEvent.changeText(screen.getByLabelText("Search office"), "madras");
  await fireEvent.press(screen.getByRole("radio", { name: "Chennai" }));
  expect(trigger()).toHaveAccessibilityValue({ text: "Chennai" });
  await fireEvent.press(trigger());
  await fireEvent.press(
    screen.getByRole("button", { name: "Clear selection" }),
  );
  expect(changed).toHaveBeenLastCalledWith(null);
});
