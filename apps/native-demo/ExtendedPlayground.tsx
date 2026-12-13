import { useEffect, useState } from "react";
import { BackHandler, ScrollView, StatusBar } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from "@react-native-documents/picker";
import {
  BottomSheet,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetTrigger,
  Button,
  Calendar,
  Card,
  Container,
  DatePicker,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTrigger,
  Dropdown,
  FileUpload,
  Grid,
  Heading,
  Label,
  NavigationMenu,
  Pagination,
  Popover,
  SearchInput,
  Slider,
  Stack,
  Stepper,
  Switch,
  Table,
  Text,
  Tooltip,
  SafeArea,
  useTheme,
} from "@lucarix/native";
import type { UploadFile } from "@lucarix/native";

const reports = [
  {
    id: "activity",
    cells: { title: "Workspace activity", frequency: "Weekly" },
  },
  { id: "delivery", cells: { title: "Delivery status", frequency: "Daily" } },
  {
    id: "subscriptions",
    cells: { title: "Subscriber changes", frequency: "Monthly" },
  },
  { id: "archive", cells: { title: "Archive summary", frequency: "Weekly" } },
  { id: "failed", cells: { title: "Failed deliveries", frequency: "Daily" } },
  { id: "inbox", cells: { title: "Inbox summary", frequency: "Weekly" } },
  { id: "digest", cells: { title: "Team digest", frequency: "Monthly" } },
  {
    id: "reschedule",
    cells: { title: "Schedule changes", frequency: "Daily" },
  },
];
const columns = [
  { key: "title", label: "Report", minWidth: 164 },
  { key: "frequency", label: "Frequency" },
];
const sections = [
  { id: "reports", label: "Reports" },
  { id: "schedule", label: "Schedule" },
  { id: "attachments", label: "Attachments" },
];
const filters = [
  { value: "Weekly", label: "Show weekly reports" },
  { value: "", label: "Show all reports" },
];

async function pickAttachments({
  multiple,
}: {
  multiple: boolean;
}): Promise<readonly UploadFile[] | null> {
  try {
    const selected = await pick({
      type: [types.plainText],
      allowMultiSelection: multiple,
    });
    if (selected.some((file) => !file.hasRequestedType)) {
      throw new Error("Choose a plain text file.");
    }
    return selected.map((file) => ({
      uri: file.uri,
      name: file.name ?? "Untitled attachment",
      ...(file.type ? { mimeType: file.type } : {}),
      ...(file.size == null ? {} : { size: file.size }),
    }));
  } catch (error) {
    if (isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED)
      return null;
    throw error;
  }
}

export function ExtendedPlayground({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const { theme, colorScheme } = useTheme();
  const [section, setSection] = useState("reports");
  const [rtl, setRtl] = useState(false);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(3);
  const [date, setDate] = useState("2026-11-28");
  const [files, setFiles] = useState<readonly UploadFile[]>([]);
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

  const term = query.trim().toLowerCase();
  const matches = reports.filter(({ cells }) =>
    `${cells.title} ${cells.frequency}`.toLowerCase().includes(term),
  );
  const visible = matches.slice((page - 1) * pageSize, page * pageSize);
  const direction = rtl ? "rtl" : "ltr";

  function search(next: string) {
    setQuery(next);
    setPage(1);
  }

  return (
    <SafeArea
      insets={insets}
      style={{ flex: 1, backgroundColor: theme.colors.background }}
    >
      <StatusBar
        barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingVertical: theme.spacing.lg }}
      >
        <Container size="sm" style={{ direction }}>
          <Stack gap="md">
            <Button
              variant="ghost"
              size="sm"
              onPress={onBack}
              style={{ alignSelf: "flex-start" }}
            >
              Back to foundation
            </Button>
            <Heading size="3xl">Extended controls</Heading>
            <NavigationMenu
              accessibilityLabel="Delivery tools"
              items={sections}
              value={section}
              onValueChange={setSection}
            />
            <Stepper
              steps={sections}
              currentStep={section}
              onStepChange={setSection}
            />
            <Stack direction="row" align="center" justify="between">
              <Label>Right-to-left controls</Label>
              <Switch
                accessibilityLabel="Right-to-left controls"
                value={rtl}
                onValueChange={setRtl}
              />
            </Stack>
            {section === "reports" && (
              <Card>
                <Stack>
                  <Heading size="xl">Delivery reports</Heading>
                  <Grid minColumnWidth={124} gap="sm">
                    <Stack gap="xs">
                      <Text size="sm" tone="muted">
                        Matching reports
                      </Text>
                      <Text
                        style={{
                          fontWeight: theme.typography.fontWeight.semibold,
                        }}
                      >
                        {String(matches.length)}
                      </Text>
                    </Stack>
                    <Stack gap="xs">
                      <Text size="sm" tone="muted">
                        Reports per page
                      </Text>
                      <Text
                        style={{
                          fontWeight: theme.typography.fontWeight.semibold,
                        }}
                        accessibilityLabel={`${pageSize} reports per page`}
                      >
                        {String(pageSize)}
                      </Text>
                    </Stack>
                  </Grid>
                  <SearchInput
                    accessibilityLabel="Search reports"
                    placeholder="Name or frequency"
                    value={query}
                    onValueChange={search}
                  />
                  <Slider
                    label="Reports per page"
                    min={2}
                    max={6}
                    step={1}
                    value={pageSize}
                    direction={direction}
                    onValueChange={(value) => {
                      setPageSize(Math.round(value));
                      setPage(1);
                    }}
                  />
                  <Stack direction="row" gap="sm" wrap>
                    <Dropdown
                      label="Report actions"
                      title="Filter reports"
                      items={filters}
                      direction={direction}
                      onSelect={search}
                    />
                    <Drawer>
                      <DrawerTrigger variant="outline">
                        Delivery summary
                      </DrawerTrigger>
                      <DrawerContent
                        label="Delivery summary details"
                        direction={direction}
                      >
                        <Stack>
                          <Text>{`${matches.length} matching reports`}</Text>
                          <Text>{`Scheduled for ${date}`}</Text>
                          <Text>{`${files.length} attachments selected`}</Text>
                          <DrawerClose>Close summary</DrawerClose>
                        </Stack>
                      </DrawerContent>
                    </Drawer>
                  </Stack>
                  <Table
                    columns={columns}
                    rows={visible}
                    caption="Scheduled reports"
                    emptyLabel="No matching reports."
                  />
                  {matches.length > pageSize && (
                    <Pagination
                      accessibilityLabel="Report pages"
                      totalPages={Math.ceil(matches.length / pageSize)}
                      page={page}
                      onPageChange={setPage}
                    />
                  )}
                </Stack>
              </Card>
            )}
            {section === "schedule" && (
              <Card>
                <Stack>
                  <Heading size="xl">Delivery schedule</Heading>
                  <Stack direction="row" gap="sm" wrap>
                    <DatePicker
                      label="Delivery date"
                      direction={direction}
                      value={date}
                      onValueChange={setDate}
                    />
                    <Popover
                      label="Schedule details"
                      title="Delivery date details"
                      closeLabel="Close details"
                      direction={direction}
                    >
                      <Text>{`The next delivery is scheduled for ${date}.`}</Text>
                    </Popover>
                  </Stack>
                  <Tooltip
                    label="Date help"
                    message="Use the calendar to pick a delivery date."
                  />
                  <Calendar
                    value={date}
                    onValueChange={setDate}
                    direction={direction}
                  />
                </Stack>
              </Card>
            )}
            {section === "attachments" && (
              <Card>
                <Stack>
                  <Heading size="xl">Report attachments</Heading>
                  <FileUpload
                    label="Attach text files"
                    multiple
                    pickFiles={pickAttachments}
                    value={files}
                    onFilesChange={setFiles}
                  />
                  <Text accessibilityLiveRegion="polite">
                    {files.length
                      ? `Attachments ready to review: ${files.length}`
                      : "No attachments selected."}
                  </Text>
                  <BottomSheet>
                    <BottomSheetTrigger variant="outline">
                      Review attachments
                    </BottomSheetTrigger>
                    <BottomSheetContent label="Attachment review">
                      <Stack>
                        {files.length ? (
                          files.map((file) => (
                            <Text key={file.uri}>{file.name}</Text>
                          ))
                        ) : (
                          <Text>No attachments selected.</Text>
                        )}
                        <BottomSheetClose>Done reviewing</BottomSheetClose>
                      </Stack>
                    </BottomSheetContent>
                  </BottomSheet>
                </Stack>
              </Card>
            )}
          </Stack>
        </Container>
      </ScrollView>
    </SafeArea>
  );
}
