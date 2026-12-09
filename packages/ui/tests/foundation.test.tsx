import axe from "axe-core";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Container,
  Divider,
  Heading,
  IconButton,
  Input,
  Label,
  Progress,
  Radio,
  Select,
  Skeleton,
  Spinner,
  Stack,
  Switch,
  Text,
  Textarea,
  ThemeProvider,
} from "../src/index.js";

afterEach(cleanup);

describe("foundation controls", () => {
  it("keeps loading actions disabled and non-submit actions out of form submission", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    const onPress = vi.fn();
    render(
      <ThemeProvider mode="light">
        <form onSubmit={onSubmit}>
          <Button onClick={onPress}>Preview</Button>
          <Button loading type="submit">
            Saving
          </Button>
          <IconButton
            label="Remove item"
            icon={<span>decorative</span>}
            size="sm"
            tone="danger"
          />
          <Button type="submit">Save changes</Button>
        </form>
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Preview" }));
    await user.click(screen.getByRole("button", { name: "Remove item" }));
    const loading = screen.getByRole<HTMLButtonElement>("button", {
      name: "Saving",
    });
    expect(loading.disabled).toBe(true);
    expect(loading.getAttribute("aria-busy")).toBe("true");
    await user.click(loading);
    expect(onPress).toHaveBeenCalledOnce();
    expect(onSubmit).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it("uses native labels, validity and form values for every field type", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      return Object.fromEntries(new FormData(event.currentTarget));
    });
    render(
      <ThemeProvider defaultMode="dark" preset="ocean">
        <form onSubmit={onSubmit}>
          <Label htmlFor="email" required>
            Email
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            aria-invalid="true"
            aria-describedby="email-help"
          />
          <Text id="email-help">Use your work email address.</Text>
          <Label htmlFor="note">Note</Label>
          <Textarea id="note" name="note" />
          <Label>
            <Checkbox name="updates" value="yes" /> Email updates
          </Label>
          <fieldset>
            <legend>Frequency</legend>
            <Label>
              <Radio name="frequency" value="weekly" defaultChecked /> Weekly
            </Label>
            <Label>
              <Radio name="frequency" value="daily" /> Daily
            </Label>
          </fieldset>
          <Label>
            <Switch name="quiet" value="on" /> Quiet mode
          </Label>
          <Label htmlFor="region">Region</Label>
          <Select
            name="region"
            id="region"
            required
            placeholder="Choose region"
          >
            <option value="chennai">Chennai</option>
            <option value="delhi">Delhi</option>
          </Select>
          <Button type="submit">Save</Button>
        </form>
      </ThemeProvider>,
    );
    const email = screen.getByRole<HTMLInputElement>("textbox", {
      name: "Email",
    });
    const region = screen.getByRole<HTMLSelectElement>("combobox", {
      name: "Region",
    });
    expect(email.validity.valueMissing).toBe(true);
    expect(email.getAttribute("aria-describedby")).toBe("email-help");
    expect(region.value).toBe("");
    expect(region.validity.valueMissing).toBe(true);
    await user.type(email, "team@example.test");
    await user.type(
      screen.getByRole("textbox", { name: "Note" }),
      "Quarterly report",
    );
    await user.click(screen.getByRole("checkbox", { name: "Email updates" }));
    await user.click(screen.getByRole("radio", { name: "Daily" }));
    await user.click(screen.getByRole("switch", { name: "Quiet mode" }));
    await user.selectOptions(region, "chennai");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit.mock.results[0]?.value).toEqual({
      email: "team@example.test",
      note: "Quarterly report",
      updates: "yes",
      frequency: "daily",
      quiet: "on",
      region: "chennai",
    });
  });

  it("lets a controlled switch and multiple select reflect parent state", async () => {
    const user = userEvent.setup();

    function Form() {
      const [enabled, setEnabled] = useState(false);
      const [values, setValues] = useState<string[]>(["a"]);
      return (
        <>
          <Switch
            aria-label="Automatic refresh"
            checked={enabled}
            onChange={(event) => setEnabled(event.currentTarget.checked)}
            disabled={false}
          />
          <Select
            multiple
            aria-label="Projects"
            value={values}
            onChange={(event) =>
              setValues(
                Array.from(
                  event.currentTarget.selectedOptions,
                  (option) => option.value,
                ),
              )
            }
          >
            <option value="a">Accounts</option>
            <option value="b">Billing</option>
          </Select>
        </>
      );
    }
    render(
      <ThemeProvider>
        <Form />
      </ThemeProvider>,
    );
    const toggle = screen.getByRole<HTMLInputElement>("switch", {
      name: "Automatic refresh",
    });
    toggle.focus();
    await user.keyboard(" ");
    expect(toggle.checked).toBe(true);
    const select = screen.getByRole<HTMLSelectElement>("listbox", {
      name: "Projects",
    });
    await user.selectOptions(select, "b");
    expect(
      Array.from(select.selectedOptions, (option) => option.value),
    ).toEqual(["a", "b"]);
  });
});

describe("foundation display and feedback", () => {
  it("renders token-based layout and semantic text", () => {
    render(
      <ThemeProvider mode="light" dir="rtl">
        <Container size="sm" data-testid="container">
          <Card variant="filled" aria-label="Profile" role="region">
            <Stack
              data-testid="stack"
              direction="row"
              align="center"
              gap="lg"
              wrap
            >
              <Avatar name="Asha Raman" />
              <Heading as="h3">Asha Raman</Heading>
              <Text as="span" tone="muted">
                Account owner
              </Text>
              <Badge tone="success" variant="solid">
                Active
              </Badge>
            </Stack>
            <Divider decorative={false} orientation="vertical" />
          </Card>
        </Container>
      </ThemeProvider>,
    );
    const card = screen.getByRole("region", { name: "Profile" });
    expect(within(card).getByRole("heading", { level: 3 }).textContent).toBe(
      "Asha Raman",
    );
    expect(
      within(card).getByRole("img", { name: "Asha Raman" }).textContent,
    ).toBe("AR");
    expect(within(card).getByText("Active").dataset.tone).toBe("success");
    expect(
      within(card).getByRole("separator").getAttribute("aria-orientation"),
    ).toBe("vertical");
    expect(screen.getByTestId("stack").style.gap).toBe(
      "var(--lucarix-spacing-lg)",
    );
    expect(screen.getByTestId("container").style.maxInlineSize).toBe(
      "var(--lucarix-breakpoint-sm)",
    );
  });

  it("uses accessible initials until the image loads and retries when its source changes", () => {
    const { rerender } = render(
      <Avatar name="Asha Raman" src="/missing.jpg" />,
    );
    const avatar = screen.getByRole("img", { name: "Asha Raman" });
    const original = avatar.querySelector("img");
    if (!original) throw new Error("The first avatar image did not render.");

    fireEvent.error(original);
    expect(avatar.querySelector("img")).toBeNull();
    expect(avatar.textContent).toBe("AR");
    rerender(<Avatar name="Asha Raman" src="/photo.jpg" />);
    const replacement = avatar.querySelector("img");
    if (!replacement)
      throw new Error("The replacement avatar image did not render.");
    fireEvent.load(replacement);
    expect(replacement.dataset.loaded).toBe("true");
  });

  it("distinguishes progress and live feedback from decorative loaders", () => {
    render(
      <ThemeProvider>
        <Alert tone="danger" heading="Upload failed" live="assertive">
          Try again.
        </Alert>
        <Alert heading="Storage information">
          Your files stay on this device.
        </Alert>
        <Spinner label="Loading profile" />
        <Spinner />
        <Skeleton data-testid="skeleton" shape="circle" />
        <Progress label="Upload" value={130} max={100} />
        <Progress label="Preparing" />
      </ThemeProvider>,
    );
    expect(screen.getByRole("alert").textContent).toContain("Upload failed");
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(
      screen.getByRole("status", { name: "Loading profile" }),
    ).toBeDefined();
    expect(screen.getByTestId("skeleton").getAttribute("aria-hidden")).toBe(
      "true",
    );
    expect(
      screen
        .getByRole("progressbar", { name: "Upload" })
        .getAttribute("aria-valuenow"),
    ).toBe("100");
    expect(
      screen
        .getByRole("progressbar", { name: "Preparing" })
        .getAttribute("aria-valuenow"),
    ).toBeNull();
  });

  it("passes automated accessibility checks for a composed form and feedback screen", async () => {
    const { container } = render(
      <ThemeProvider mode="light" preset="ocean">
        <main>
          <Heading as="h1">Account settings</Heading>
          <Label htmlFor="account">Account name</Label>
          <Input id="account" defaultValue="Lucarix" />
          <Label>
            <Switch defaultChecked /> Email alerts
          </Label>
          <Progress label="Profile completion" value={75} />
          <Button>Save settings</Button>
        </main>
      </ThemeProvider>,
    );
    const result = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(result.violations.map((item) => item.id)).toEqual([]);
  });
});
