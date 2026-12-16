"use client";

import { useRef, useState } from "react";
import * as Icons from "@lucarix/icons";
import * as UI from "@lucarix/ui";
import { themePresets } from "@lucarix/tokens";
import { components, platformFor, slugify } from "./catalog";
import {
  configure,
  featured,
  initial,
  labels,
  type ExampleName,
  type Settings,
  type Sources,
} from "./studio-controls";
import { CopyCode } from "./copy-code";
import styles from "./studio.module.css";

const iconNames = (Object.keys(Icons) as (keyof typeof Icons)[])
  .filter((name) => typeof Icons[name] === "function")
  .sort();
const glyphs: Partial<Record<ExampleName, keyof typeof Icons>> = {
  ProjectForm: "Layers",
  Input: "Mail",
  MultiSelect: "CheckCircle",
  CurrencyInput: "Wallet",
  PhoneInput: "Phone",
  PasswordInput: "Lock",
  OtpInput: "Key",
  DateRangePicker: "Calendar",
  Select: "ChevronDown",
  Textarea: "FileText",
  Button: "Bolt",
  FormErrorSummary: "CircleAlert",
  Calendar: "Calendar",
  Checkbox: "Check",
  Switch: "Sliders",
};
const presets: UI.ThemePreset[] = [
  "lucarix",
  "gold",
  "emerald",
  "ocean",
  "midnight",
  "sunset",
  "minimal",
];
const library: ExampleName[] = [
  ...featured,
  ...components
    .map(([name]) => name)
    .filter((name) => !featured.some((f) => f === name))
    .sort(),
];
const tools = ["Components", "Themes", "Icons"] as const;
type Tool = (typeof tools)[number];
const symbols = {
  Components: Icons.Layers,
  Themes: Icons.Palette,
  Icons: Icons.Grid,
};
function friendly(name: string) {
  return name.replace(/([a-z])([A-Z])/g, "$1 $2").replace("Otp ", "OTP ");
}
function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
function contrast(hex: string) {
  const [r = 0, g = 0, b = 0] = (hex.match(/[a-f\d]{2}/gi) ?? []).map(
    (pair) => {
      const c = parseInt(pair, 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    },
  );
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return l > 0.179 ? "#000000" : "#FFFFFF";
}
function customAccent(primary: string, background: string) {
  if (!primary) return {};
  const onPrimary = contrast(primary);
  const tint = (n: number) =>
    "#" +
    (primary.match(/../g) ?? [])
      .map((c) =>
        Math.round(
          parseInt(c, 16) * (1 - n) + (onPrimary === "#000000" ? 255 : 0) * n,
        )
          .toString(16)
          .padStart(2, "0"),
      )
      .join("");
  // Keep focus visible when a custom fill has the same polarity as the surface.
  const focusRing =
    contrast(primary) === contrast(background) ? contrast(background) : primary;
  return {
    primary,
    primaryHover: tint(0.09),
    primaryPressed: tint(0.18),
    onPrimary,
    focusRing,
  };
}
function Range({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (n: number) => void;
}) {
  return (
    <label className={styles.range}>
      <span>
        {label}
        <b>{value}</b>
      </span>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
    </label>
  );
}
function Choice<T extends string>({
  label,
  value,
  items,
  change,
}: {
  label: string;
  value: T;
  items: readonly T[];
  change: (value: T) => void;
}) {
  return (
    <label className={styles.group}>
      {label}
      <select value={value} onChange={(e) => change(e.target.value as T)}>
        {items.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
    </label>
  );
}
function Properties({
  name,
  label,
  settings,
  update,
  rename,
}: {
  name: ExampleName;
  label: string;
  settings: Settings;
  update: (s: Partial<Settings>) => void;
  rename: (label: string) => void;
}) {
  const s = settings;
  const project = name === "ProjectForm",
    picker = name === "MultiSelect" || name === "Select",
    input = [
      "Input",
      "PhoneInput",
      "PasswordInput",
      "CurrencyInput",
      "PercentageInput",
      "OtpInput",
      "Textarea",
    ].includes(name);
  const toggle = (key: keyof Settings, text: string) => (
    <UI.Switch
      label={text}
      checked={!!s[key]}
      onCheckedChange={(checked) => update({ [key]: checked })}
    />
  );
  const range = (
    key: keyof Settings,
    text: string,
    min: number,
    max: number,
  ) => (
    <Range
      value={Number(s[key])}
      label={text}
      min={min}
      max={max}
      onChange={(n) => update({ [key]: n })}
    />
  );
  return (
    <>
      {labels[name] && (
        <label className={styles.group}>
          {project ? "Form title" : "Label"}
          <input
            value={label}
            placeholder={labels[name]}
            maxLength={48}
            onChange={(e) => rename(e.target.value)}
          />
        </label>
      )}
      {(project || picker || input) && (
        <Choice
          label="Label position"
          value={s.placement}
          items={["inside", "outside"] as const}
          change={(placement) => update({ placement })}
        />
      )}
      {(project || name === "CurrencyInput") && (
        <Choice
          label="Currency"
          value={s.currency}
          items={["INR", "USD", "EUR", "GBP", "JPY"]}
          change={(currency) => update({ currency })}
        />
      )}
      {(name === "CurrencyInput" || name === "PercentageInput") &&
        toggle("allowNegative", "Negative values")}
      {name === "Input" && (
        <Choice
          label="Input type"
          value={s.type}
          items={["email", "text", "url"] as const}
          change={(type) => update({ type })}
        />
      )}
      {name === "PhoneInput" && (
        <Choice
          label="Country"
          value={s.country}
          items={["IN", "US", "GB", "DE", "AU", "SG"] as const}
          change={(country) => update({ country })}
        />
      )}
      {name === "PercentageInput" && (
        <>
          <Choice
            label="Locale"
            value={s.locale}
            items={["en-US", "de-DE", "fr-FR", "en-IN", "tr-TR"]}
            change={(locale) => update({ locale })}
          />
          {range("fractionDigits", "Decimal places", 0, 4)}
        </>
      )}
      {name === "Motion" && (
        <>
          <Choice
            label="Transition"
            value={s.preset}
            items={["fade", "slide", "scale"] as const}
            change={(preset) => update({ preset })}
          />
          {range("duration", "Duration (ms)", 0, 1000)}
          {s.preset === "slide" && range("distance", "Slide distance", -48, 48)}
          {toggle("reducedMotion", "Reduce motion")}
        </>
      )}
      {name === "PasswordInput" && range("minLength", "Minimum length", 6, 24)}
      {name === "OtpInput" && range("length", "Digits", 4, 10)}
      {name === "MultiSelect" && range("maxSelected", "Selection limit", 1, 6)}
      {name === "Progress" && range("percent", "Percent", 0, 100)}
      {name === "Badge" && (
        <Choice
          label="Tone"
          value={s.tone}
          items={["success", "warning", "danger", "info"] as const}
          change={(tone) => update({ tone })}
        />
      )}
      {name === "Button" && (
        <Choice
          label="Variant"
          value={s.variant}
          items={["solid", "outline", "ghost"] as const}
          change={(variant) => update({ variant })}
        />
      )}
      {(project || input) && (
        <Choice
          label="Validate on"
          value={s.mode}
          items={["blur", "change"] as const}
          change={(mode) => update({ mode })}
        />
      )}
      {(picker || input || name === "Button") && (
        <Choice
          label="Size"
          value={s.size}
          items={["sm", "md", "lg"] as const}
          change={(size) => update({ size })}
        />
      )}
      {(project || picker) && toggle("searchable", "Search options")}
      {picker && toggle("virtualized", "Virtualize 500 teams")}
      {picker &&
        (s.virtualized
          ? range("optionHeight", "Row height", 44, 80)
          : range("pageSize", "Options per page", 1, 6))}
      {project && toggle("summary", "Error summary")}
      {(picker || name === "DateRangePicker") &&
        toggle("clearable", "Clear action")}
      {input && toggle("required", "Required")}
      {(name === "Textarea" || name === "Input") &&
        toggle("showCount", "Show count")}
      {["Switch", "Checkbox", "DateRangePicker", "Button"].includes(name) &&
        toggle("disabled", "Disabled")}
      {!labels[name] && <p>{components.find(([key]) => key === name)?.[2]}</p>}
      {name !== "ProjectForm" && (
        <a href={"/components/" + slugify(name) + "/"}>
          View all props <Icons.ArrowRight size={15} />
        </a>
      )}
    </>
  );
}
export function ComponentStudio({ sources }: { sources: Sources }) {
  const parent = UI.useTheme();
  const [tool, setTool] = useState<Tool>("Components");
  const [name, setName] = useState<ExampleName>("ProjectForm");
  const [query, setQuery] = useState("");
  const [settings, setSettings] = useState(initial);
  const [label, setLabel] = useState(labels.ProjectForm ?? "");
  const [preset, setPreset] = useState<UI.ThemePreset>("lucarix");
  const [radius, setRadius] = useState(10);
  const [density, setDensity] = useState<UI.ThemeDensity>("comfortable");
  const [scheme, setScheme] = useState<UI.ColorScheme>();
  const [custom, setCustom] = useState("");
  const [codeOpen, setCodeOpen] = useState(false);
  const [native, setNative] = useState(false);
  const [revision, setRevision] = useState(0);
  const [icon, setIcon] = useState<keyof typeof Icons>("Layers");
  const [iconSize, setIconSize] = useState(40),
    [stroke, setStroke] = useState(1.75),
    [iconColor, setIconColor] = useState("");
  const iconRef = useRef<HTMLDivElement>(null);
  const mode = scheme ?? parent.colorScheme;
  const isIcons = tool === "Icons",
    isTheme = tool === "Themes";
  const side = name === "ProjectForm" ? "both" : platformFor(name);
  const mobileOnly = side === "native" && !isTheme;
  const useNative = isIcons
    ? native
    : mobileOnly || (side === "both" && native);
  const colors = themePresets[preset][mode].colors;
  const accent = custom || colors.primary;
  const radii = { sm: Math.round(radius * 0.6), md: radius, lg: radius + 4 };
  const byScheme = (key: UI.ColorScheme) => ({
    radii,
    ...(custom
      ? {
          colors: customAccent(
            custom,
            themePresets[preset][key].colors.background,
          ),
        }
      : {}),
  });
  const theme = {
    preset,
    density,
    mode,
    overrides: { light: byScheme("light"), dark: byScheme("dark") },
  };
  const provider =
    '<UI.ThemeProvider preset="' +
    preset +
    '" density="' +
    density +
    '" mode="' +
    mode +
    '" overrides={' +
    JSON.stringify(theme.overrides) +
    "}>";
  const { element, code } = configure(
    isTheme && side === "native" ? "ProjectForm" : name,
    label.trim() || labels[name] || "New project",
    settings,
    useNative,
    sources,
    provider,
  );
  const matches = (text: string) =>
    text
      .toLowerCase()
      .replace(/\s/g, "")
      .includes(query.toLowerCase().replace(/\s/g, ""));
  const choices = library.filter((key) => matches(key));
  const matchesIcons = iconNames.filter(matches);
  const Glyph = Icons[icon];
  const color = iconColor || accent;
  const iconCode =
    "import { " +
    icon +
    ' } from "@lucarix/icons' +
    (useNative ? "/native" : "") +
    '";\n\nexport default function Preview(){\n  return <' +
    icon +
    " size={" +
    iconSize +
    '} color="' +
    color +
    '" strokeWidth={' +
    stroke +
    "}/>;\n}";
  const tokenCode =
    "// Pass these props to ThemeProvider from @lucarix/ui or @lucarix/native.\nexport const theme = " +
    JSON.stringify(theme, null, 2) +
    " as const;\n";
  const output = isIcons ? iconCode : isTheme ? tokenCode : code;
  function choose(next: ExampleName) {
    setName(next);
    setLabel(labels[next] ?? "");
    setSettings(initial);
    setRevision((v) => v + 1);
  }
  function choosePreset(next: UI.ThemePreset) {
    setPreset(next);
    setCustom("");
    setIconColor("");
  }
  function reset() {
    choose("ProjectForm");
    setQuery("");
    choosePreset("lucarix");
    setRadius(10);
    setDensity("comfortable");
    setScheme(undefined);
    setIconSize(40);
    setStroke(1.75);
    setIcon("Layers");
    setNative(false);
    setCodeOpen(false);
  }
  const swatchSelected = (key: UI.ThemePreset) =>
    isIcons
      ? color === themePresets[key][mode].colors.primary
      : key === preset && !custom;
  const palette = (
    <div className={styles.palette}>
      {presets.map((key) => (
        <button
          key={key}
          aria-label={"Studio preset " + key}
          title={key}
          aria-pressed={swatchSelected(key)}
          onClick={() =>
            isIcons
              ? setIconColor(themePresets[key][mode].colors.primary)
              : choosePreset(key)
          }
          style={{
            background: themePresets[key][mode].colors.primary,
            color: themePresets[key][mode].colors.onPrimary,
          }}
        >
          {swatchSelected(key) && <Icons.Check size={15} strokeWidth={3} />}
        </button>
      ))}
    </div>
  );
  const inputColor = (
    text: string,
    value: string,
    change: (c: string) => void,
  ) => (
    <label className={styles.color}>
      {text}
      <span>
        {value.toUpperCase()}
        <input
          type="color"
          value={value}
          onChange={(event) => change(event.target.value)}
        />
      </span>
    </label>
  );
  return (
    <section
      className={"docs-width " + styles.studio}
      id="studio"
      aria-labelledby="home-title"
    >
      <header className={styles.intro}>
        <h1 id="home-title">
          Component{" "}
          <span>
            Studio
            <svg
              viewBox="0 0 180 14"
              aria-hidden="true"
              preserveAspectRatio="none"
            >
              <path
                d="M2 10Q79 -4 173 5Q185 7 176 12Q91 7 3 14Z"
                fill="currentColor"
              />
            </svg>
          </span>
        </h1>
        <p>
          Make it yours. Try live components, tune the theme and take the code
          to React or React Native.
        </p>
      </header>
      <div className={styles.shell}>
        <div className={styles.toolbar}>
          <div className={styles.tools} role="group" aria-label="Studio tools">
            {tools.map((key) => {
              const Symbol = symbols[key];
              return (
                <button
                  key={key}
                  onClick={() => {
                    setTool(key);
                    setQuery("");
                    setCodeOpen(false);
                  }}
                  aria-pressed={key === tool}
                >
                  <Symbol size={17} />
                  {key}
                </button>
              );
            })}
          </div>
          <div className={styles.actions}>
            <button
              onClick={reset}
              title="Reset studio"
              aria-label="Reset studio"
            >
              <Icons.RotateCcw size={17} />
            </button>
            <button
              aria-label={
                mode === "dark"
                  ? "Preview in light mode"
                  : "Preview in dark mode"
              }
              title="Toggle preview theme"
              onClick={() => setScheme(mode === "light" ? "dark" : "light")}
            >
              {mode === "dark" ? (
                <Icons.Sun size={18} />
              ) : (
                <Icons.Moon size={18} />
              )}
            </button>
            <button
              className={styles.source}
              aria-expanded={codeOpen}
              onClick={() => setCodeOpen(!codeOpen)}
            >
              <Icons.Code size={18} />
              {codeOpen ? "Preview" : "Get code"}
            </button>
          </div>
        </div>
        <div className={styles.workspace}>
          <div className={styles.library}>
            {isTheme ? (
              <>
                <h2>Theme Studio</h2>
                <div className={styles.presetList}>
                  {presets.map((key) => (
                    <button
                      key={key}
                      onClick={() => choosePreset(key)}
                      aria-pressed={key === preset && !custom}
                    >
                      <span
                        style={{
                          background: themePresets[key][mode].colors.primary,
                        }}
                      />
                      {key}
                      {key === preset && !custom && <Icons.Check size={17} />}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <label className={styles.search}>
                  <Icons.Search size={17} />
                  <input
                    type="search"
                    aria-label={isIcons ? "Search icons" : "Search studio"}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={
                      isIcons
                        ? "Search " + iconNames.length + " icons"
                        : "Search"
                    }
                  />
                </label>
                {isIcons ? (
                  <div className={styles.icons}>
                    {matchesIcons.map((key) => {
                      const Art = Icons[key];
                      return (
                        <button
                          key={key}
                          aria-label={"Choose " + key}
                          title={key}
                          onClick={() => setIcon(key)}
                          aria-pressed={key === icon}
                        >
                          <Art size={21} />
                        </button>
                      );
                    })}
                    {!matchesIcons.length && <p>No matching icons</p>}
                  </div>
                ) : (
                  <>
                    <div className={styles.list}>
                      {choices.map((key) => {
                        const ItemIcon = Icons[glyphs[key] ?? "Grid"];
                        return (
                          <button
                            key={key}
                            aria-pressed={key === name}
                            onClick={() => choose(key)}
                          >
                            <ItemIcon size={17} />
                            {friendly(key)}
                            {key !== "ProjectForm" &&
                              platformFor(key) === "native" && (
                                <Icons.Smartphone size={14} />
                              )}
                          </button>
                        );
                      })}
                      {!choices.length && <p>No matching components</p>}
                    </div>
                    <select
                      className={styles.smallPicker}
                      aria-label="Choose component"
                      value={choices.includes(name) ? name : ""}
                      onChange={(e) => choose(e.target.value as ExampleName)}
                    >
                      <option value="" disabled>
                        {choices.length ? "Choose component" : "No results"}
                      </option>
                      {choices.map((key) => (
                        <option key={key} value={key}>
                          {friendly(key)}
                        </option>
                      ))}
                    </select>
                  </>
                )}
              </>
            )}
          </div>
          <div className={styles.canvas} data-mode={mode}>
            <div hidden={codeOpen} className={styles.stage}>
              {isIcons && (
                <div className={styles.iconSpot} ref={iconRef}>
                  <Glyph size={iconSize} strokeWidth={stroke} color={color} />
                  <strong>{icon}</strong>
                </div>
              )}
              <div className={styles.example} hidden={isIcons}>
                {mobileOnly ? (
                  <div className={styles.device}>
                    <Icons.Smartphone size={32} />
                    <strong>{friendly(name)}</strong>
                    <p>
                      Try this control in the native demo. Open the code for a
                      working React Native example.
                    </p>
                    <button onClick={() => setCodeOpen(true)}>
                      View native code
                    </button>
                  </div>
                ) : (
                  <UI.ThemeProvider
                    {...theme}
                    className={styles.demo!}
                    key={name + revision}
                  >
                    <div className={styles.paper}>{element}</div>
                  </UI.ThemeProvider>
                )}
              </div>
            </div>
            {codeOpen && (
              <div className={styles.code}>
                {!isTheme && (
                  <div
                    className={styles.platform}
                    role="group"
                    aria-label="Code platform"
                  >
                    {(isIcons || side !== "native") && (
                      <button
                        aria-pressed={!useNative}
                        onClick={() => setNative(false)}
                      >
                        <Icons.Monitor size={16} />
                        React
                      </button>
                    )}
                    {(isIcons || side !== "web") && (
                      <button
                        aria-pressed={useNative}
                        onClick={() => setNative(true)}
                      >
                        <Icons.Smartphone size={16} />
                        React Native
                      </button>
                    )}
                  </div>
                )}
                <CopyCode
                  code={output}
                  label={
                    isTheme ? "theme.ts" : (isIcons ? icon : name) + ".tsx"
                  }
                />
              </div>
            )}
          </div>
          <aside className={styles.props} aria-label="Studio settings">
            <h2>
              <Icons.Sliders size={17} />
              {isIcons
                ? "Icon settings"
                : isTheme
                  ? "Theme settings"
                  : "Properties"}
            </h2>
            {isIcons ? (
              <>
                <Choice
                  label="Icon"
                  items={iconNames}
                  value={icon}
                  change={setIcon}
                />
                <Range
                  label="Icon size"
                  value={iconSize}
                  min={12}
                  max={96}
                  onChange={setIconSize}
                />
                <Range
                  label="Stroke width"
                  value={stroke}
                  min={0.75}
                  max={3}
                  step={0.25}
                  onChange={setStroke}
                />
                {inputColor("Icon color", color, setIconColor)}
                {palette}
                <button
                  className={styles.export}
                  onClick={() => {
                    const svg = iconRef.current?.querySelector("svg");
                    if (svg)
                      download(
                        slugify(icon) + ".svg",
                        svg.outerHTML,
                        "image/svg+xml",
                      );
                  }}
                >
                  <Icons.Download size={16} />
                  Download SVG
                </button>
              </>
            ) : isTheme ? (
              <>
                {inputColor("Accent", accent, setCustom)}
                <Range
                  label="Corner radius"
                  value={radius}
                  min={0}
                  max={24}
                  onChange={setRadius}
                />
                <Choice
                  label="Density"
                  value={density}
                  items={["compact", "comfortable", "spacious"] as const}
                  change={setDensity}
                />
                <Choice
                  label="Appearance"
                  value={mode}
                  items={["light", "dark"] as const}
                  change={setScheme}
                />
                <button
                  className={styles.export}
                  onClick={() =>
                    download("lucarix-theme.ts", tokenCode, "text/plain")
                  }
                >
                  <Icons.Download size={16} />
                  Download theme
                </button>
                <p>Includes light and dark tokens for both platforms.</p>
              </>
            ) : (
              <>
                <div className={styles.swatches}>Accent{palette}</div>
                <Properties
                  name={name}
                  label={label}
                  settings={settings}
                  update={(patch) => setSettings({ ...settings, ...patch })}
                  rename={setLabel}
                />
              </>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
