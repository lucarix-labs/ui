import * as UI from "@lucarix/ui";
import * as demos from "./web-examples";
import type { ComponentName } from "./catalog";
import { ProjectForm } from "./studio-form";
import { useState, type ReactNode } from "react";

export type ExampleName = ComponentName | "ProjectForm";
export const featured = [
  "ProjectForm",
  "Input",
  "MultiSelect",
  "CurrencyInput",
  "PhoneInput",
  "PasswordInput",
  "OtpInput",
  "DateRangePicker",
  "Select",
  "Textarea",
  "Button",
  "Checkbox",
  "Switch",
  "Progress",
  "Badge",
  "FormErrorSummary",
] as const;
export const labels: Partial<Record<ExampleName, string>> = {
  ProjectForm: "New project",
  Input: "Work email",
  MultiSelect: "Teams",
  CurrencyInput: "Budget",
  PhoneInput: "Mobile number",
  PasswordInput: "New password",
  OtpInput: "Verification code",
  DateRangePicker: "Project dates",
  Select: "Team",
  Textarea: "Project brief",
  Button: "Save changes",
  Checkbox: "Email updates",
  Switch: "Notifications",
  Progress: "Upload",
  Badge: "Published",
};
export const initial = {
  placement: "inside" as "inside" | "outside",
  currency: "INR",
  mode: "blur" as "blur" | "change",
  searchable: true,
  summary: true,
  pageSize: 3,
  required: true,
  showCount: false,
  clearable: true,
  allowNegative: false,
  maxSelected: 3,
  length: 6,
  callingCode: "+91",
  minLength: 8,
  size: "md" as "sm" | "md" | "lg",
  variant: "solid" as "solid" | "outline" | "ghost",
  disabled: false,
  percent: 65,
  type: "email" as "text" | "email" | "url",
  tone: "success" as "success" | "warning" | "danger" | "info",
};
export type Settings = typeof initial;
export type Sources = Record<string, { web?: string; native?: string }>;
const teams = [
  "Design",
  "Engineering",
  "Marketing",
  "Operations",
  "Product",
  "Support",
].map((label) => ({ label, value: label }));
function jsxProps(props: object) {
  return Object.entries(props)
    .map(([key, value]) =>
      value === true ? key : key + "={" + JSON.stringify(value) + "}",
    )
    .join("\n        ");
}
function PreviewButton({
  label,
  ...props
}: { label: string } & Pick<UI.ButtonProps, "size" | "variant" | "disabled">) {
  const [saved, setSaved] = useState(false);
  return (
    <UI.Button {...props} onClick={() => setSaved(!saved)}>
      {saved ? "Undo save" : label}
    </UI.Button>
  );
}
export function configure(
  name: ExampleName,
  label: string,
  settings: Settings,
  native: boolean,
  sources: Sources,
  provider: string,
) {
  const {
    placement: labelPlacement,
    currency,
    mode: validateOn,
    searchable,
    summary,
    pageSize,
    required,
    showCount,
    clearable,
    allowNegative,
    maxSelected,
    length,
    callingCode,
    minLength,
    size,
    variant,
    disabled,
    percent,
    type,
    tone,
  } = settings;
  const field = { label, labelPlacement, size },
    text = { ...field, required, validateOn },
    picker = { ...field, searchable, pageSize, clearable, options: teams };
  const entry = sources[name]?.[native ? "native" : "web"] ?? "";
  const imports = native
    ? 'import * as UI from "@lucarix/native";'
    : '"use client";\nimport * as UI from "@lucarix/ui";\nimport "@lucarix/ui/styles.css";';
  function snippet(
    tag: string,
    props: object,
    element: ReactNode,
    children?: string,
  ) {
    const child =
      children === undefined
        ? "/>"
        : ">{" + JSON.stringify(children) + "}</UI." + tag + ">";
    const code =
      imports +
      "\n\nexport default function Preview(){\n  return (\n    " +
      provider +
      "\n      <UI." +
      tag +
      "\n        " +
      jsxProps(props) +
      "\n      " +
      child +
      "\n    </UI.ThemeProvider>\n  );\n}";
    return { element, code };
  }
  switch (name) {
    case "ProjectForm": {
      const p = {
        title: label,
        placement: labelPlacement,
        currency,
        mode: validateOn,
        searchable,
        summary,
        pageSize,
      };
      return {
        element: <ProjectForm {...p} />,
        code:
          entry.trim() +
          (!native ? '\nimport "@lucarix/ui/styles.css";' : "") +
          "\n\nexport default function Preview(){\n  return (\n    " +
          provider +
          "\n      <ProjectForm\n        " +
          jsxProps(p) +
          "\n      />\n    </UI.ThemeProvider>\n  );\n}",
      };
    }
    case "Input": {
      const p = {
        ...text,
        type,
        showCount,
        maxLength: 80,
        placeholder:
          type === "email"
            ? "name@example.com"
            : type === "url"
              ? "https://example.com"
              : "Enter text",
      };
      return snippet(name, p, <UI.Input {...p} />);
    }
    case "Textarea": {
      const p = {
        ...text,
        showCount,
        maxLength: 180,
        placeholder: "Describe the project",
      };
      return snippet(name, p, <UI.Textarea {...p} />);
    }
    case "Select":
      return snippet(name, picker, <UI.Select {...picker} />);
    case "MultiSelect": {
      const p = { ...picker, maxSelected };
      return snippet(name, p, <UI.MultiSelect {...p} />);
    }
    case "CurrencyInput": {
      const p = {
        ...text,
        allowNegative,
        currency,
        locale:
          currency === "INR" ? "en-IN" : currency === "EUR" ? "de-DE" : "en-US",
        defaultValue: "12500",
      };
      return snippet(name, p, <UI.CurrencyInput {...p} />);
    }
    case "PhoneInput": {
      const p = { ...text, callingCode, placeholder: callingCode + " …" };
      return snippet(name, p, <UI.PhoneInput {...p} />);
    }
    case "PasswordInput": {
      const p = {
        ...text,
        minLength,
        autoComplete: "new-password" as const,
        helperText: "Use at least " + minLength + " characters.",
      };
      return snippet(name, p, <UI.PasswordInput {...p} />);
    }
    case "OtpInput": {
      const p = { ...text, length, placeholder: "0".repeat(length) };
      return snippet(name, p, <UI.OtpInput {...p} />);
    }
    case "DateRangePicker": {
      const p = { label, clearable, disabled };
      return snippet(name, p, <UI.DateRangePicker {...p} />);
    }
    case "Button": {
      const p = { size, variant, disabled };
      return {
        element: <PreviewButton label={label} {...p} />,
        code:
          imports +
          '\nimport {useState} from "react";\n\nexport default function Preview(){\n  const [saved,setSaved]=useState(false);\n  return (\n    ' +
          provider +
          "\n      <UI.Button\n        " +
          jsxProps(p) +
          "\n        " +
          (native ? "onPress" : "onClick") +
          '={()=>setSaved(!saved)}\n      >\n        {saved ? "Undo save" : ' +
          JSON.stringify(label) +
          "}\n      </UI.Button>\n    </UI.ThemeProvider>\n  );\n}",
      };
    }
    case "Checkbox": {
      const p = { label, disabled };
      return snippet(name, p, <UI.Checkbox {...p} />);
    }
    case "Switch": {
      const p = { label, disabled };
      return snippet(name, p, <UI.Switch {...p} />);
    }
    case "Progress": {
      const p = { label, value: percent };
      return snippet(name, p, <UI.Progress {...p} />);
    }
    case "Badge":
      return snippet(
        name,
        { tone },
        <UI.Badge tone={tone}>{label}</UI.Badge>,
        label,
      );
    default: {
      const Demo = demos[(name + "Example") as keyof typeof demos];
      return {
        element: Demo ? <Demo /> : null,
        code: entry.replace("<UI.ThemeProvider>", () => provider),
      };
    }
  }
}
