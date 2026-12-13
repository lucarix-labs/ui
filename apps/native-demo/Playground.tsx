import {
  textRule,
  useDebouncedValue,
  useDisclosure,
  useToggle,
} from "@lucarix/hooks";
import { useState } from "react";
import { ScrollView, StatusBar, StyleSheet } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { ArrowRight, Check, Moon, RotateCcw, Sun } from "@lucarix/icons/native";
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
  DialogTrigger,
  Divider,
  Heading,
  IconButton,
  Input,
  Label,
  Progress,
  Radio,
  RadioGroup,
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
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  useTheme,
} from "@lucarix/native";
import { ExtendedPlayground } from "./ExtendedPlayground";
import { AdvancedPlayground } from "./AdvancedPlayground";
import { ChartsPlayground } from "./ChartsPlayground";
import { StudioPlayground } from "./StudioPlayground";
import { FormsPlayground } from "./FormsPlayground";

const regions = [
  {
    value: "india",
    label: "Asia/Kolkata",
    keywords: ["Chennai", "Mumbai", "Delhi"],
  },
  { value: "uk", label: "Europe/London" },
  { value: "sg", label: "Asia/Singapore" },
  { value: "jp", label: "Asia/Tokyo" },
  { value: "au", label: "Australia/Sydney" },
  { value: "us", label: "America/New_York" },
];
const messages = { email: "Use name@company.com." };
const validateEmail = textRule({ type: "email", required: true, messages });
const styles = StyleSheet.create({
  screen: { flex: 1 },
  name: { flexShrink: 1 },
});

export function Playground() {
  return (
    <SafeAreaProvider>
      <ThemeProvider preset="lucarix">
        <ToastProvider>
          <Preferences />
        </ToastProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function Preferences() {
  const { theme, colorScheme, setMode } = useTheme();
  const [email, setEmail] = useState("reports@example.test");
  const [note, setNote] = useState("");
  const [region, setRegion] = useState<string | null>("india");
  const [frequency, setFrequency] = useState<string | null>("weekly");
  const [copy, setCopy] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const {
    isOpen: notice,
    open: showNotice,
    setOpen: setNotice,
  } = useDisclosure();
  const [saved, setSaved] = useState(0);
  const [error, setError] = useState(false);
  const [rtlPreview, , setRtlPreview] = useToggle();
  const [extended, setExtended] = useState(false);
  const [advanced, setAdvanced] = useState(false);
  const [charts, setCharts] = useState(false);
  const [studio, setStudio] = useState(false);
  const [forms, setForms] = useState(false);
  const draftNote = useDebouncedValue(note, 250).trim();
  const next = colorScheme === "light" ? "dark" : "light";
  const ThemeIcon = next === "dark" ? Moon : Sun;
  function reset() {
    setEmail("reports@example.test");
    setNote("");
    setRegion("india");
    setFrequency("weekly");
    setCopy(false);
    setQuiet(false);
    setError(false);
  }
  function save() {
    const valid = !validateEmail(email) && region !== null;
    setError(!valid);
    if (valid) {
      setSaved((count) => count + 1);
      showNotice();
    }
  }
  if (studio) return <StudioPlayground onBack={() => setStudio(false)} />;
  if (extended) return <ExtendedPlayground onBack={() => setExtended(false)} />;
  if (advanced) return <AdvancedPlayground onBack={() => setAdvanced(false)} />;
  if (charts) return <ChartsPlayground onBack={() => setCharts(false)} />;
  if (forms) return <FormsPlayground onBack={() => setForms(false)} />;

  return (
    <SafeAreaView
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
    >
      <StatusBar
        barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingVertical: theme.spacing.xl }}
      >
        <Container size="sm">
          <Stack gap="lg">
            <Heading size="3xl">Delivery preferences</Heading>
            <Text tone="muted">
              Choose who receives workspace summaries and when they arrive.
            </Text>
            <Button onPress={() => setStudio(true)}>
              Try Component Studio
            </Button>
            <Button variant="outline" onPress={() => setExtended(true)}>
              Try extended controls
            </Button>
            <Button variant="outline" onPress={() => setAdvanced(true)}>
              Try advanced controls
            </Button>
            <Button variant="outline" onPress={() => setCharts(true)}>
              Try the charts
            </Button>
            <Button variant="outline" onPress={() => setForms(true)}>
              Try the forms
            </Button>
            <Button
              variant="outline"
              tone="neutral"
              accessibilityLabel={`Use ${next} theme`}
              startIcon={
                <ThemeIcon size={18} color={theme.colors.foreground} />
              }
              onPress={() => setMode(next)}
            >
              Use {next} theme
            </Button>
            <Stack direction="row" align="center" gap="sm" wrap>
              <Label>Right-to-left icon preview</Label>
              <Switch
                accessibilityLabel="Right-to-left icon preview"
                value={rtlPreview}
                onValueChange={setRtlPreview}
              />
              <ArrowRight
                size={20}
                color={theme.colors.primary}
                direction={rtlPreview ? "rtl" : "ltr"}
                label={`Forward direction, ${rtlPreview ? "right to left" : "left to right"}`}
              />
            </Stack>
            <Card>
              <Stack direction="row" align="center">
                <Avatar name="Asha Raman" decorative />
                <Stack gap="none" style={styles.name}>
                  <Heading size="lg">Asha Raman</Heading>
                  <Text size="sm" tone="muted">
                    Workspace owner
                  </Text>
                </Stack>
                <Badge tone="success">Active</Badge>
              </Stack>
            </Card>
            <Tabs defaultValue="settings">
              <TabsList accessibilityLabel="Workspace">
                <TabsTrigger value="settings">Settings</TabsTrigger>
                <TabsTrigger value="history">History</TabsTrigger>
              </TabsList>
              <TabsContent value="settings">
                <Stack gap="lg">
                  <Stack gap="xs">
                    <Input
                      label="Report recipient"
                      labelPlacement="inside"
                      type="email"
                      required
                      value={email}
                      onValueChange={setEmail}
                      messages={messages}
                      reserveErrorSpace
                      error={error ? validateEmail(email) : undefined}
                    />
                  </Stack>
                  <Stack gap="xs">
                    <Select
                      searchable
                      pageSize={3}
                      labelPlacement="inside"
                      label="Timezone"
                      options={regions}
                      clearable
                      error={
                        error && !region ? "Choose a timezone." : undefined
                      }
                      value={region}
                      onValueChange={setRegion}
                    />
                  </Stack>
                  <Stack gap="xs">
                    <Textarea
                      label="Delivery notes"
                      maxLength={240}
                      showCount
                      placeholder="Instructions for your team"
                      value={note}
                      onChangeText={setNote}
                    />
                    <Text size="sm" tone="muted">
                      {`Draft preview: ${draftNote || "no note entered."}`}
                    </Text>
                  </Stack>
                  <RadioGroup
                    accessibilityLabel="Report frequency"
                    value={frequency}
                    onValueChange={setFrequency}
                  >
                    <Label>Report frequency</Label>
                    <Stack direction="row" wrap>
                      <Radio label="Weekly" value="weekly" />
                      <Radio label="Daily" value="daily" />
                    </Stack>
                  </RadioGroup>
                  <Checkbox
                    label="Send me a copy"
                    checked={copy}
                    onCheckedChange={setCopy}
                  />
                  <Stack direction="row" align="center" justify="between">
                    <Label>Quiet hours</Label>
                    <Switch
                      accessibilityLabel="Quiet hours"
                      value={quiet}
                      onValueChange={setQuiet}
                    />
                  </Stack>
                  {error && (
                    <Alert
                      tone="danger"
                      live="assertive"
                      heading="Check delivery settings"
                    >
                      <Text>
                        Enter a valid email address and choose a timezone.
                      </Text>
                    </Alert>
                  )}
                  <Divider />
                  <Stack direction="row" wrap>
                    <Button
                      startIcon={
                        <Check size={18} color={theme.colors.onPrimary} />
                      }
                      onPress={save}
                    >
                      Save preferences
                    </Button>
                    <Dialog>
                      <DialogTrigger variant="outline">
                        Review settings
                      </DialogTrigger>
                      <DialogContent label="Review delivery settings">
                        <Stack>
                          <DialogDescription>
                            Confirm the recipient and schedule for this
                            workspace.
                          </DialogDescription>
                          <Text>{email.trim() || "Recipient missing"}</Text>
                          <Text>
                            {frequency === "daily"
                              ? "Daily summary"
                              : "Weekly summary"}
                          </Text>
                          <DialogClose>Done</DialogClose>
                        </Stack>
                      </DialogContent>
                    </Dialog>
                    <IconButton
                      label="Reset preferences"
                      onPress={reset}
                      variant="ghost"
                      icon={
                        <RotateCcw size={18} color={theme.colors.primary} />
                      }
                    />
                  </Stack>
                </Stack>
              </TabsContent>
              <TabsContent value="history">
                <Alert
                  heading={saved ? "Preferences updated" : "No changes yet"}
                  tone="info"
                >
                  <Text>
                    {saved
                      ? `${saved} updates saved in this session.`
                      : "Saved changes appear here during this session."}
                  </Text>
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
            <Stack gap="sm">
              <Text>Account setup</Text>
              <Progress label="Account setup" value={saved ? 100 : 75} />
              <Stack direction="row" align="center">
                <Spinner label="Preview loading" />
                <Skeleton style={{ maxWidth: 100 }} />
              </Stack>
            </Stack>
          </Stack>
        </Container>
      </ScrollView>
      <ToastViewport>
        <Toast
          open={notice}
          onOpenChange={setNotice}
          tone="success"
          announcement="Preferences saved"
        >
          <ToastTitle>Preferences saved</ToastTitle>
          <ToastDescription>
            Your changes will apply to the next summary.
          </ToastDescription>
          <Stack direction="row" wrap>
            <ToastAction
              altText="Reset preferences to defaults"
              onPress={reset}
            >
              Reset
            </ToastAction>
            <ToastClose>Dismiss</ToastClose>
          </Stack>
        </Toast>
      </ToastViewport>
    </SafeAreaView>
  );
}
