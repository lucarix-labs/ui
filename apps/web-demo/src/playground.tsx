"use client";

import { useDebouncedValue, useDisclosure, useToggle } from "@lucarix/hooks";
import { ArrowRight, Download, RotateCcw } from "@lucarix/icons";
import { themePresets } from "@lucarix/tokens";
import type {
  ThemeDensity,
  ThemeMode,
  ThemeOverridesByScheme,
  ThemePreset,
} from "@lucarix/tokens";
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Container,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Textarea,
  ThemeProvider,
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@lucarix/ui";
import { useState } from "react";
import type { FormEvent } from "react";
import { AdvancedPlayground } from "./advanced-playground";
import { ChartsPlayground } from "./charts-playground";
import { FormsPlayground } from "./forms-playground";
import { ExtendedPlayground } from "./extended-playground";

function colorOverrides(accent: string): ThemeOverridesByScheme | undefined {
  if (!/^#[0-9a-f]{6}$/i.test(accent)) return undefined;
  const luminance = [0.2126, 0.7152, 0.0722].reduce((sum, weight, index) => {
    const start = index * 2 + 1;
    const srgb = parseInt(accent.slice(start, start + 2), 16) / 255;
    return (
      sum +
      weight *
        (srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4)
    );
  }, 0);
  const colors = {
    primary: accent,
    primaryHover: accent,
    primaryPressed: accent,
    onPrimary: luminance > 0.179 ? "#000000" : "#FFFFFF",
  };
  return { light: { colors }, dark: { colors } };
}

export function Playground() {
  const [mode, setMode] = useState<ThemeMode>("system");
  const [preset, setPreset] = useState<ThemePreset>("lucarix");
  const [density, setDensity] = useState<ThemeDensity>("comfortable");
  const [accent, setAccent] = useState("");
  const [notes, setNotes] = useState("");
  const [rtl, toggleRtl] = useToggle();
  const {
    isOpen: notice,
    open: showNotice,
    setOpen: setNotice,
  } = useDisclosure();
  const [saved, setSaved] = useState(0);
  const draftNote = useDebouncedValue(notes, 250).trim();
  const overrides = colorOverrides(accent);

  function downloadTheme() {
    const profile = {
      mode,
      preset,
      density,
      direction: rtl ? "rtl" : "ltr",
      overrides: overrides ?? {},
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(profile, null, 2)], {
        type: "application/json",
      }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "lucarix-theme.json";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved((count) => count + 1);
    showNotice();
  }

  return (
    <ThemeProvider
      className="lucarix-playground"
      mode={mode}
      preset={preset}
      density={density}
      dir={rtl ? "rtl" : "ltr"}
      {...(overrides ? { overrides } : {})}
    >
      <ToastProvider>
        <Container size="lg">
          <Stack gap="xl">
            <Stack gap="sm">
              <Heading as="h1">Foundation playground</Heading>
              <Text tone="muted">
                Adjust the theme and try the same controls in a delivery
                settings form.
              </Text>
              <a className="lui-section-link" href="#extended-components">
                Try the extended components
              </a>
              <a className="lui-section-link" href="#advanced-components">
                Try the advanced components
              </a>
              <a className="lui-section-link" href="#charts">
                Try the charts
              </a>
              <a className="lui-section-link" href="#forms">
                Try the forms
              </a>
            </Stack>
            <Card role="region" aria-label="Theme builder">
              <Stack gap="lg">
                <Heading as="h2" size="xl">
                  Theme builder
                </Heading>
                <div className="lui-fields">
                  <Stack gap="xs">
                    <Label htmlFor="lui-mode">Color mode</Label>
                    <Select
                      id="lui-mode"
                      value={mode}
                      onChange={(e) =>
                        setMode(e.currentTarget.value as ThemeMode)
                      }
                    >
                      <option value="system">System</option>
                      <option value="light">Light</option>
                      <option value="dark">Dark</option>
                    </Select>
                  </Stack>
                  <Stack gap="xs">
                    <Label htmlFor="lui-preset">Preset</Label>
                    <Select
                      id="lui-preset"
                      value={preset}
                      onChange={(e) =>
                        setPreset(e.currentTarget.value as ThemePreset)
                      }
                    >
                      {Object.keys(themePresets).map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </Select>
                  </Stack>
                  <Stack gap="xs">
                    <Label htmlFor="lui-density">Density</Label>
                    <Select
                      id="lui-density"
                      value={density}
                      onChange={(e) =>
                        setDensity(e.currentTarget.value as ThemeDensity)
                      }
                    >
                      <option value="compact">Compact</option>
                      <option value="comfortable">Comfortable</option>
                      <option value="spacious">Spacious</option>
                    </Select>
                  </Stack>
                  <Stack gap="xs">
                    <Label htmlFor="lui-accent">Custom accent</Label>
                    <Input
                      id="lui-accent"
                      placeholder="#075985"
                      value={accent}
                      aria-invalid={Boolean(accent && !overrides)}
                      onChange={(e) => setAccent(e.currentTarget.value)}
                    />
                  </Stack>
                </div>
                <Stack direction="row" align="center" justify="between" wrap>
                  <Stack direction="row" align="center" gap="sm">
                    <Label>
                      <Switch checked={rtl} onChange={toggleRtl} />{" "}
                      Right-to-left layout
                    </Label>
                    <ArrowRight
                      size={20}
                      direction={rtl ? "rtl" : "ltr"}
                      label="Forward direction"
                    />
                  </Stack>
                  <Button
                    variant="outline"
                    startIcon={<Download size={18} />}
                    onClick={downloadTheme}
                  >
                    Download theme
                  </Button>
                </Stack>
              </Stack>
            </Card>
            <Card role="region" aria-label="Delivery preferences">
              <Stack>
                <Stack direction="row" align="center" wrap>
                  <Avatar name="Asha Raman" decorative />
                  <Stack gap="none">
                    <Heading as="h2" size="lg">
                      Delivery preferences
                    </Heading>
                    <Text size="sm" tone="muted">
                      Asha Raman
                    </Text>
                  </Stack>
                  <Badge tone="success">Active</Badge>
                </Stack>
                <Tabs defaultValue="settings">
                  <TabsList aria-label="Delivery preferences">
                    <TabsTrigger value="settings">Settings</TabsTrigger>
                    <TabsTrigger value="history">History</TabsTrigger>
                  </TabsList>
                  <TabsContent value="settings">
                    <form onSubmit={save}>
                      <Stack gap="lg">
                        <div className="lui-fields">
                          <Stack gap="xs">
                            <Input
                              label="Report recipient"
                              labelPlacement="inside"
                              id="lui-email"
                              type="email"
                              defaultValue="reports@example.test"
                              required
                            />
                          </Stack>
                          <Stack gap="xs">
                            <Textarea
                              label="Delivery notes"
                              maxLength={240}
                              showCount
                              id="lui-notes"
                              rows={2}
                              placeholder="Instructions for your team"
                              value={notes}
                              onChange={(event) =>
                                setNotes(event.currentTarget.value)
                              }
                            />
                            <Text
                              size="sm"
                              tone="muted"
                              className="lui-note-preview"
                            >
                              {`Draft preview: ${draftNote || "no note entered."}`}
                            </Text>
                          </Stack>
                        </div>
                        <fieldset className="lui-frequency">
                          <legend>Frequency</legend>
                          <Stack direction="row" wrap>
                            <Label>
                              <Radio name="frequency" defaultChecked /> Weekly
                            </Label>
                            <Label>
                              <Radio name="frequency" /> Daily
                            </Label>
                          </Stack>
                        </fieldset>
                        <Label>
                          <Checkbox /> Send a copy
                        </Label>
                        <Divider />
                        <Stack direction="row" wrap>
                          <Button type="submit">Save preferences</Button>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline">Review settings</Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogTitle>
                                Review delivery settings
                              </DialogTitle>
                              <DialogDescription>
                                Confirm the recipient and schedule before
                                saving.
                              </DialogDescription>
                              <DialogClose asChild>
                                <Button>Done</Button>
                              </DialogClose>
                            </DialogContent>
                          </Dialog>
                          <IconButton
                            variant="ghost"
                            label="Clear preview notes"
                            icon={<RotateCcw size={18} />}
                            onClick={() => setNotes("")}
                          />
                        </Stack>
                      </Stack>
                    </form>
                  </TabsContent>
                  <TabsContent value="history">
                    <Alert
                      heading={saved ? "Preferences updated" : "No changes yet"}
                    >
                      {saved} updates saved in this session.
                    </Alert>
                  </TabsContent>
                </Tabs>
                <Accordion type="single" collapsible>
                  <AccordionItem value="delivery">
                    <AccordionHeader>
                      <AccordionTrigger>Delivery details</AccordionTrigger>
                    </AccordionHeader>
                    <AccordionContent>
                      <Text>
                        Summaries include workspace activity from the previous
                        reporting period.
                      </Text>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
                <Text>Account setup</Text>
                <Progress label="Account setup" value={saved ? 100 : 75} />
                <Stack direction="row" align="center">
                  <Spinner label="Loading preview" />
                  <Skeleton style={{ maxInlineSize: 100 }} />
                </Stack>
              </Stack>
            </Card>
            <ExtendedPlayground />
            <AdvancedPlayground />
            <ChartsPlayground direction={rtl ? "rtl" : "ltr"} />
            <FormsPlayground />
          </Stack>
        </Container>
        <Toast open={notice} tone="success" onOpenChange={setNotice}>
          <ToastTitle>Preferences saved</ToastTitle>
          <ToastDescription>
            Your changes will apply to the next summary.
          </ToastDescription>
          <ToastClose>Dismiss</ToastClose>
        </Toast>
        <ToastViewport />
      </ToastProvider>
    </ThemeProvider>
  );
}
