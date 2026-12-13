"use client";

import { useState } from "react";
import { bindInput, bindSelect, useForm } from "@lucarix/forms";
import { textRule } from "@lucarix/hooks";
import { ArrowRight, Check, Mail, RotateCcw } from "@lucarix/icons";
import {
  Button,
  Input,
  Label,
  Select,
  Stack,
  Switch,
  ThemeProvider,
  useTheme,
} from "@lucarix/ui";
import { CopyCode } from "./copy-code";
import styles from "./showcase.module.css";

const teams = [
  "Design",
  "Engineering",
  "Marketing",
  "Operations",
  "Product",
  "Support",
];
const options = teams.map((label) => ({ value: label, label }));
const themes = ["lucarix", "gold", "ocean", "emerald", "midnight"] as const;
const defaults = {
  placement: "inside" as "inside" | "outside",
  mode: "blur" as "change" | "blur",
  count: false,
  searchable: true,
  paginated: true,
  theme: "lucarix" as (typeof themes)[number],
};
type Settings = typeof defaults;
const rules = {
  email: textRule({
    type: "email",
    required: true,
    maxLength: 80,
    messages: { email: "Use name@company.com." },
  }),
  team: (value: string | null) =>
    value ? undefined : "Choose a team for the invitation.",
};

function makeCode(settings: Settings, native: boolean) {
  const { placement, mode, count, searchable, paginated, theme } = settings;
  return `${native ? "" : '"use client";\nimport "@lucarix/ui/styles.css";\n'}import { Button, Input, Select, Stack, Text, ThemeProvider } from "@lucarix/${native ? "native" : "ui"}";
import { bindInput, bindSelect, useForm } from "@lucarix/forms";
import { textRule } from "@lucarix/hooks";

const teams = ${JSON.stringify(teams)}
  .map(label => ({ label, value: label }));

export default function Invite() {
  const form = useForm({
    initialValues: { email: "", team: null as string | null },
    mode: "${mode}",
    rules: {
      email: textRule({
        type: "email", required: true, maxLength: 80,
        messages: { email: "Use name@company.com." },
      }),
      team: value => value ? undefined : "Choose a team for the invitation.",
    },
  });
  const preview = () => void form.submit(() => {}); // Local preview only

  return (
    <ThemeProvider preset="${theme}">
      <Stack gap="md">
        <Input
          {...bindInput(form.field("email"))}
          type="email" label="Work email" required
          labelPlacement="${placement}"
          placeholder="name@company.com"
          reserveErrorSpace maxLength={80}${count ? " showCount" : ""}
        />
        <Select
          {...bindSelect(form.field("team"))}
          label="Team" labelPlacement="${placement}"
          placeholder="Choose a team"
          options={teams}${searchable ? " searchable" : ""}${paginated ? " pageSize={3}" : ""} clearable
        />
        <Button ${native ? "onPress" : "onClick"}={preview}>Preview invite</Button>
        {form.status === "success" && (
          <Text>{form.values.email} → {form.values.team}</Text>
        )}
      </Stack>
    </ThemeProvider>
  );
}`;
}

function Segment<T extends string>({
  label,
  choices,
  value,
  change,
}: {
  label: string;
  choices: readonly [T, string][];
  value: T;
  change: (next: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className={styles.segment}>
      {choices.map(([key, name]) => (
        <button
          type="button"
          key={key}
          aria-pressed={key === value}
          onClick={() => change(key)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

export function FieldStudio() {
  const [settings, set] = useState(defaults);
  const [view, setView] = useState<"controls" | "web" | "native">("controls");
  const { colorScheme, theme } = useTheme();
  const form = useForm({
    initialValues: { email: "", team: null as string | null },
    mode: settings.mode,
    rules,
  });
  const { placement, mode, count, searchable, paginated } = settings;
  const change = (patch: Partial<Settings>) =>
    set((previous) => ({ ...previous, ...patch }));
  const reset = () => {
    set(defaults);
    form.reset();
    setView("controls");
  };
  const overrides = {
    typography: theme.typography,
    colors: {
      surface: theme.colors.surface,
      foreground: theme.colors.foreground,
      border: theme.colors.border,
    },
  };
  return (
    <div className={styles.workbench}>
      <div className={styles.stage}>
        <ThemeProvider
          preset={settings.theme}
          mode={colorScheme}
          overrides={{ light: overrides, dark: overrides }}
          className={styles.sample!}
        >
          <form
            noValidate
            aria-label="Invite preview"
            onSubmit={(event) => {
              event.preventDefault();
              void form.submit(() => {});
            }}
          >
            <Stack gap="md">
              <div className={styles.intro}>
                <span>
                  <Mail size={21} />
                </span>
                <div>
                  <h3>Invite a teammate</h3>
                  <p>Preview only. No email is sent.</p>
                </div>
              </div>
              <Input
                {...bindInput(form.field("email"))}
                label="Work email"
                type="email"
                autoComplete="off"
                required
                labelPlacement={placement}
                placeholder="name@company.com"
                showCount={count}
                reserveErrorSpace
                maxLength={80}
              />
              <Select
                {...bindSelect(form.field("team"))}
                label="Team"
                aria-required="true"
                labelPlacement={placement}
                placeholder="Choose a team"
                options={options}
                searchable={searchable}
                clearable
                {...(paginated ? { pageSize: 3 } : {})}
              />
              <Button type="submit" endIcon={<ArrowRight size={17} />}>
                Preview invite
              </Button>
              {form.status === "success" && (
                <div className={styles.confirmation} role="status">
                  <Check size={17} />{" "}
                  <span>
                    {form.values.email} → {form.values.team}
                  </span>
                </div>
              )}
            </Stack>
          </form>
        </ThemeProvider>
      </div>
      <div className={styles.controls}>
        <div className={styles.controlHead}>
          <Segment
            label="Field studio"
            choices={[
              ["controls", "Customize"],
              ["web", "React"],
              ["native", "React Native"],
            ]}
            value={view}
            change={setView}
          />
          <button
            type="button"
            onClick={reset}
            className={styles.reset}
            aria-label="Reset field studio"
            title="Reset field studio"
          >
            <RotateCcw size={17} />
          </button>
        </div>
        {view === "controls" ? (
          <div className={styles.settings}>
            <div className={styles.setting}>
              <span>Accent</span>
              <div
                className={styles.colors}
                role="group"
                aria-label="Form accent"
              >
                {themes.map((name) => (
                  <button
                    aria-label={"Form color " + name}
                    title={name}
                    type="button"
                    aria-pressed={settings.theme === name}
                    key={name}
                    onClick={() => change({ theme: name })}
                  >
                    <span data-color={name}>
                      {name === settings.theme && (
                        <Check size={15} strokeWidth={3} />
                      )}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <div className={styles.setting}>
              <span>Label position</span>
              <Segment
                label="Label position"
                choices={[
                  ["inside", "Inside"],
                  ["outside", "Above"],
                ]}
                value={placement}
                change={(placement) => change({ placement })}
              />
            </div>
            <div className={styles.setting}>
              <span>Validate email</span>
              <Segment
                label="Validate email"
                choices={[
                  ["blur", "On blur"],
                  ["change", "As you type"],
                ]}
                value={mode}
                change={(mode) => change({ mode })}
              />
            </div>
            <Label className={styles.setting}>
              Character count
              <Switch
                checked={count}
                onChange={(e) => change({ count: e.target.checked })}
              />
            </Label>
            <Label className={styles.setting}>
              Search teams
              <Switch
                checked={searchable}
                onChange={(e) => change({ searchable: e.target.checked })}
              />
            </Label>
            <Label className={styles.setting}>
              Three teams per page
              <Switch
                checked={paginated}
                onChange={(e) => change({ paginated: e.target.checked })}
              />
            </Label>
          </div>
        ) : (
          <CopyCode
            key={view}
            code={makeCode(settings, view === "native")}
            label={view === "native" ? "Invite.native.tsx" : "Invite.tsx"}
          />
        )}
        <div className={styles.referenceLinks}>
          <a className="text-link" href="/components/input/">
            Input API <ArrowRight size={14} />
          </a>
          <a className="text-link" href="/components/select/">
            Select API <ArrowRight size={14} />
          </a>
          <a className="text-link" href="/playground/#forms">
            Advanced forms <ArrowRight size={14} />
          </a>
        </div>
      </div>
    </div>
  );
}
