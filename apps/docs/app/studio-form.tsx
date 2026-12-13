"use client";
import * as UI from "@lucarix/ui";
import { bindInput, bindMultiSelect, useForm } from "@lucarix/forms";
import { currencyCodec, textRule } from "@lucarix/hooks";
import { Layers } from "@lucarix/icons";

type Settings = {
  placement?: "inside" | "outside";
  currency?: string;
  mode?: "blur" | "change" | "submit";
  searchable?: boolean;
  summary?: boolean;
  pageSize?: number;
  title?: string;
};
const teams = [
  "Design",
  "Engineering",
  "Marketing",
  "Operations",
  "Product",
  "Support",
].map((label) => ({ label, value: label }));

export function ProjectForm({
  placement = "inside",
  currency = "INR",
  mode = "blur",
  searchable = true,
  summary = true,
  pageSize = 3,
  title = "New project",
}: Settings) {
  const { theme } = UI.useTheme();
  const money = currencyCodec({
    currency,
    locale: currency === "INR" ? "en-IN" : "en-US",
  });
  const form = useForm({
    initialValues: {
      name: "Summer launch",
      budget: "12500",
      teams: [] as readonly string[],
      email: "",
      sms: false,
      phone: "",
    },
    mode,
    steps: [
      {
        id: "details",
        label: "Project details",
        fields: ["name", "budget", "teams"],
      },
      {
        id: "contact",
        label: "Contact details",
        fields: ["email", "sms", "phone"],
      },
    ],
    visibleWhen: { phone: (v) => v.sms },
    rules: {
      name: (v) => (v.trim() ? undefined : "Enter a project name."),
      budget: (v) => (!v ? "Enter a budget." : money.validate(v)),
      teams: (v) => (v.length ? undefined : "Choose at least one team."),
      email: textRule({
        type: "email",
        required: true,
        messages: { required: "Enter a work email." },
      }),
      phone: (v) =>
        /^\+[1-9]\d{7,14}$/.test(v)
          ? undefined
          : "Enter a phone number with country code.",
    },
  });
  if (form.status === "success")
    return (
      <UI.Stack>
        <UI.Badge tone="success">Preview complete</UI.Badge>
        <UI.Heading size="xl">{form.values.name}</UI.Heading>
        <UI.Text>
          {money.format(form.values.budget) +
            " · " +
            form.values.teams.join(", ")}
        </UI.Text>
        <UI.Text tone="muted">This example stays on your device.</UI.Text>
        <UI.Button onClick={() => form.reset()}>Start again</UI.Button>
      </UI.Stack>
    );
  return (
    <UI.Stack gap="md">
      <UI.Stack direction="row" align="center" gap="sm" wrap>
        <Layers color={theme.colors.primary} size={25} />
        <UI.Heading size="xl">{title}</UI.Heading>
        <UI.Badge>
          {"Step " + (form.stepIndex + 1) + " of " + form.stepCount}
        </UI.Badge>
      </UI.Stack>
      {summary && <UI.FormErrorSummary items={form.summary} />}
      {form.errors.form && <UI.Text>{form.errors.form}</UI.Text>}
      {form.isLastStep ? (
        <UI.Stack gap="sm" key="contact">
          <UI.Input
            {...bindInput(form.field("email"))}
            label="Work email"
            type="email"
            required
            labelPlacement={placement}
            placeholder="you@example.com"
          />
          <UI.Checkbox
            label="Send SMS updates"
            checked={form.values.sms}
            onCheckedChange={(checked) => form.field("sms").setValue(checked)}
          />
          {form.isVisible("phone") && (
            <UI.PhoneInput
              {...bindInput(form.field("phone"))}
              label="Mobile number"
              placeholder="+91 98765 43210"
              required
              labelPlacement={placement}
            />
          )}
          <UI.Button
            loading={form.isSubmitting}
            onClick={() => void form.submit(() => {})}
          >
            Preview project
          </UI.Button>
          <UI.Button variant="ghost" onClick={form.previousStep}>
            Back
          </UI.Button>
        </UI.Stack>
      ) : (
        <UI.Stack gap="sm" key="details">
          <UI.Input
            {...bindInput(form.field("name"))}
            label="Project name"
            required
            labelPlacement={placement}
          />
          <UI.CurrencyInput
            {...bindInput(form.field("budget"))}
            label="Budget"
            currency={currency}
            locale={currency === "INR" ? "en-IN" : "en-US"}
            required
            labelPlacement={placement}
          />
          <UI.MultiSelect
            {...bindMultiSelect(form.field("teams"))}
            label="Teams"
            labelPlacement={placement}
            options={teams}
            placeholder="Choose teams"
            searchable={searchable}
            pageSize={pageSize}
            clearable
          />
          <UI.Button onClick={() => void form.nextStep()}>Continue</UI.Button>
        </UI.Stack>
      )}
    </UI.Stack>
  );
}
