import {
  ActionSheet,
  AppBar,
  Button,
  Container,
  Heading,
  Input,
  KeyboardAwareContainer,
  Label,
  ListItem,
  PullToRefresh,
  SafeArea,
  Stack,
  SwipeableRow,
  Text,
  useTheme,
} from "@lucarix/native";
import { useEffect, useRef, useState } from "react";
import { BackHandler, Keyboard, StatusBar, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const originalReports = [
  {
    id: "delivery",
    title: "Delivery summary",
    description: "Ready for review",
  },
  { id: "access", title: "Access review", description: "Two requests pending" },
  { id: "billing", title: "Billing export", description: "Available offline" },
];

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topAction: { flexGrow: 1 },
});

export function AdvancedPlayground({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const { colorScheme, setMode, theme } = useTheme();
  const [rtl, setRtl] = useState(false);
  const [archived, setArchived] = useState<readonly string[]>([]);
  const [showArchived, setShowArchived] = useState(false);
  const [selected, setSelected] = useState("");
  const [note, setNote] = useState("");
  const [savedNote, setSavedNote] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [revision, setRevision] = useState(0);
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        onBack();
        return true;
      },
    );
    return () => subscription.remove();
  }, [onBack]);

  useEffect(
    () => () => {
      if (refreshTimer.current !== null) clearTimeout(refreshTimer.current);
    },
    [],
  );

  function refresh() {
    if (refreshTimer.current !== null) return;
    setRefreshing(true);
    refreshTimer.current = setTimeout(() => {
      refreshTimer.current = null;
      setRevision((current) => current + 1);
      setRefreshing(false);
    }, 350);
  }

  function saveNote() {
    const value = note.trim();
    if (!value) return;
    setSavedNote(value);
    Keyboard.dismiss();
  }

  const available = revision
    ? [
        ...originalReports,
        {
          id: "sync",
          title: "Latest sync report",
          description: "Updated in this session",
        },
      ]
    : originalReports;
  const reports = available.filter(
    (entry) => showArchived === archived.includes(entry.id),
  );
  const direction = rtl ? "rtl" : "ltr";
  const nextTheme = colorScheme === "light" ? "dark" : "light";

  return (
    <SafeArea
      insets={insets}
      direction={direction}
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
    >
      <StatusBar
        barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
      />
      <AppBar
        title="Report inbox"
        subtitle="Advanced native controls"
        leading={
          <Button variant="ghost" size="sm" onPress={onBack}>
            Back
          </Button>
        }
        trailing={
          <Button
            variant="outline"
            size="sm"
            onPress={() => setMode(nextTheme)}
          >
            {nextTheme === "dark" ? "Dark theme" : "Light theme"}
          </Button>
        }
      />
      <KeyboardAwareContainer
        keyboardDismissMode="none"
        testID="advanced-inbox-scroll"
        contentContainerStyle={{ paddingVertical: theme.spacing.md }}
        refreshControl={
          <PullToRefresh refreshing={refreshing} onRefresh={refresh} />
        }
      >
        <Container size="sm">
          <Stack gap="lg">
            <Stack direction="row" gap="sm" wrap>
              <Button
                size="sm"
                variant="outline"
                style={styles.topAction}
                onPress={() => setRtl((current) => !current)}
              >
                {rtl ? "Use LTR layout" : "Use RTL layout"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                style={styles.topAction}
                onPress={refresh}
                loading={refreshing}
              >
                Refresh inbox
              </Button>
            </Stack>
            <ActionSheet
              title="Inbox actions"
              triggerLabel="Open inbox actions"
              items={[
                {
                  id: "filter",
                  label: showArchived
                    ? "Show active reports"
                    : "Show archived reports",
                },
                {
                  id: "restore",
                  label: "Restore archived reports",
                  disabled: archived.length === 0,
                },
              ]}
              onSelect={(id) => {
                if (id === "filter") setShowArchived((current) => !current);
                if (id === "restore") {
                  setArchived([]);
                  setShowArchived(false);
                }
              }}
            />
            <Stack gap="xs">
              <Heading size="lg">
                {showArchived ? "Archived reports" : "Active reports"}
              </Heading>
              <Text size="sm" tone="muted" accessibilityLiveRegion="polite">
                {revision
                  ? `Inbox refreshed ${revision} ${revision === 1 ? "time" : "times"}`
                  : "Pull down to refresh the inbox."}
              </Text>
              {selected && (
                <Text size="sm" accessibilityLiveRegion="polite">
                  {selected}
                </Text>
              )}
            </Stack>
            <Stack gap="xs">
              {reports.length === 0 && (
                <Text tone="muted">No reports in this view.</Text>
              )}
              {reports.map((report) => (
                <SwipeableRow
                  key={report.id}
                  testID={`advanced-report-${report.id}`}
                  label={report.title}
                  direction={direction}
                  action={{
                    label: showArchived ? "Restore" : "Archive",
                    ...(!showArchived ? { tone: "danger" as const } : {}),
                    onPress: () => {
                      setArchived((current) =>
                        showArchived
                          ? current.filter((id) => id !== report.id)
                          : [...current, report.id],
                      );
                      setSelected(
                        `${showArchived ? "Restored" : "Archived"} ${report.title}.`,
                      );
                    },
                  }}
                >
                  <ListItem
                    title={report.title}
                    description={report.description}
                    onPress={() => setSelected(`Opened ${report.title}.`)}
                  />
                </SwipeableRow>
              ))}
            </Stack>
            <Stack gap="sm">
              <Heading size="lg">Review note</Heading>
              <Label>Inbox note</Label>
              <Input
                accessibilityLabel="Inbox note"
                value={note}
                onChangeText={setNote}
                placeholder="Add a note"
                returnKeyType="done"
                onSubmitEditing={saveNote}
              />
              <Button onPress={saveNote} disabled={!note.trim()}>
                Save inbox note
              </Button>
              {savedNote && (
                <Text accessibilityLiveRegion="polite">
                  Saved note: {savedNote}
                </Text>
              )}
            </Stack>
          </Stack>
        </Container>
      </KeyboardAwareContainer>
    </SafeArea>
  );
}
