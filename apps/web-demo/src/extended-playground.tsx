import { useState } from "react";
import {
  BottomSheet,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetTitle,
  BottomSheetTrigger,
  Button,
  Calendar,
  Card,
  DatePicker,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownSeparator,
  DropdownTrigger,
  FileUpload,
  Grid,
  Heading,
  Label,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  Pagination,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  SearchInput,
  Slider,
  Stack,
  Stepper,
  Table,
  Text,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@lucarix/ui";

const reports = [
  ["Workspace activity", "Weekly"],
  ["Delivery status", "Daily"],
  ["Subscriber changes", "Monthly"],
  ["Archive summary", "Weekly"],
  ["Failed deliveries", "Daily"],
  ["Inbox summary", "Weekly"],
  ["Team digest", "Monthly"],
  ["Schedule changes", "Daily"],
];
const steps = [
  { id: "reports", label: "Reports" },
  { id: "schedule", label: "Schedule" },
  { id: "attachments", label: "Attachments" },
];

export function ExtendedPlayground() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(3);
  const [step, setStep] = useState("reports");
  const [date, setDate] = useState("2026-11-28");
  const [files, setFiles] = useState<File[]>([]);
  const [rejected, setRejected] = useState<string[]>([]);
  const term = query.trim().toLowerCase();
  const matches = reports.filter((report) =>
    report.join(" ").toLowerCase().includes(term),
  );
  const visible = matches.slice((page - 1) * pageSize, page * pageSize);

  function search(value: string) {
    setQuery(value);
    setPage(1);
  }

  function changeStep(id: string) {
    setStep(id);
    document.getElementById(`extended-${id}`)?.focus();
  }

  return (
    <section
      id="extended-components"
      aria-labelledby="extended-heading"
      className="lui-extended"
    >
      <Stack gap="lg">
        <Heading as="h2" id="extended-heading">
          Extended components
        </Heading>
        <NavigationMenu aria-label="Delivery tools">
          <NavigationMenuList>
            <NavigationMenuItem value="reports">
              <NavigationMenuLink
                href="#extended-reports"
                onClick={() => setStep("reports")}
              >
                Report directory
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem value="setup">
              <NavigationMenuTrigger>Delivery setup</NavigationMenuTrigger>
              <NavigationMenuContent>
                <NavigationMenuLink
                  href="#extended-schedule"
                  onClick={() => setStep("schedule")}
                >
                  Scheduling tools
                </NavigationMenuLink>
                <NavigationMenuLink
                  href="#extended-attachments"
                  onClick={() => setStep("attachments")}
                >
                  Attachment tools
                </NavigationMenuLink>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
        <Stepper
          aria-label="Delivery setup steps"
          steps={steps}
          currentStep={step}
          onStepChange={changeStep}
        />
        <Grid minColumnWidth="19rem" gap="lg">
          <Card>
            <Stack>
              <Heading as="h3" id="extended-reports" tabIndex={-1}>
                Delivery reports
              </Heading>
              <Stack gap="xs">
                <Label htmlFor="extended-search">Search reports</Label>
                <SearchInput
                  id="extended-search"
                  value={query}
                  onValueChange={search}
                  placeholder="Name or frequency"
                />
              </Stack>
              <Stack gap="xs">
                <Label htmlFor="extended-page-size">Reports per page</Label>
                <Slider
                  id="extended-page-size"
                  min={2}
                  max={6}
                  step={1}
                  value={pageSize}
                  onValueChange={(value) => {
                    setPageSize(value);
                    setPage(1);
                  }}
                />
                <output htmlFor="extended-page-size">{`${pageSize} reports per page`}</output>
              </Stack>
              <Stack direction="row" wrap>
                <Dropdown>
                  <DropdownTrigger asChild>
                    <Button variant="outline">Report actions</Button>
                  </DropdownTrigger>
                  <DropdownContent align="start">
                    <DropdownItem onSelect={() => search("Weekly")}>
                      Show weekly reports
                    </DropdownItem>
                    <DropdownSeparator />
                    <DropdownItem onSelect={() => search("")}>
                      Show all reports
                    </DropdownItem>
                  </DropdownContent>
                </Dropdown>
                <Drawer>
                  <DrawerTrigger asChild>
                    <Button variant="outline">Delivery summary</Button>
                  </DrawerTrigger>
                  <DrawerContent>
                    <DrawerTitle>Delivery summary</DrawerTitle>
                    <DrawerDescription>
                      Review the current report schedule and attachments.
                    </DrawerDescription>
                    <Stack>
                      <Text>{`${matches.length} matching reports`}</Text>
                      <Text>{`Scheduled for ${date}`}</Text>
                      <Text>{`${files.length} attachments selected`}</Text>
                      <DrawerClose asChild>
                        <Button>Close summary</Button>
                      </DrawerClose>
                    </Stack>
                  </DrawerContent>
                </Drawer>
              </Stack>
              <Table>
                <caption>Scheduled reports</caption>
                <thead>
                  <tr>
                    <th scope="col">Report</th>
                    <th scope="col">Frequency</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.length ? (
                    visible.map(([name, frequency]) => (
                      <tr key={name}>
                        <th scope="row">{name}</th>
                        <td>{frequency}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={2}>No matching reports.</td>
                    </tr>
                  )}
                </tbody>
              </Table>
              {matches.length > pageSize && (
                <Pagination
                  aria-label="Report pages"
                  page={page}
                  totalPages={Math.ceil(matches.length / pageSize)}
                  onPageChange={setPage}
                />
              )}
            </Stack>
          </Card>
          <Card>
            <Stack>
              <Heading as="h3" id="extended-schedule" tabIndex={-1}>
                Delivery schedule
              </Heading>
              <Stack direction="row" wrap>
                <DatePicker
                  label="Delivery date"
                  value={date}
                  onValueChange={setDate}
                />
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline">Schedule details</Button>
                  </PopoverTrigger>
                  <PopoverContent align="start" aria-label="Schedule details">
                    <Stack gap="sm">
                      <Text>{`The next delivery is scheduled for ${date}.`}</Text>
                      <PopoverClose asChild>
                        <Button size="sm" variant="ghost">
                          Close details
                        </Button>
                      </PopoverClose>
                    </Stack>
                  </PopoverContent>
                </Popover>
                <TooltipProvider delayDuration={200}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost">Date help</Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      Use the calendar to pick a delivery date.
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </Stack>
              <Calendar value={date} onValueChange={setDate} />
            </Stack>
          </Card>
        </Grid>
        <Card>
          <Stack>
            <Heading as="h3" id="extended-attachments" tabIndex={-1}>
              Report attachments
            </Heading>
            <Stack gap="xs">
              <Label htmlFor="extended-files">Attach text files</Label>
              <FileUpload
                id="extended-files"
                accept=".txt,.csv"
                multiple
                onFilesChange={(selected) => {
                  setFiles(selected);
                  setRejected([]);
                }}
                onFilesRejected={(selected) =>
                  setRejected(selected.map((file) => file.name))
                }
              />
            </Stack>
            <Text role="status">
              {files.length
                ? `Attached: ${files.map((file) => file.name).join(", ")}`
                : "No attachments selected."}
            </Text>
            {rejected.length > 0 && (
              <Text role="alert">{`Unsupported files: ${rejected.join(", ")}`}</Text>
            )}
            <BottomSheet>
              <BottomSheetTrigger asChild>
                <Button variant="outline">Review attachments</Button>
              </BottomSheetTrigger>
              <BottomSheetContent>
                <BottomSheetTitle>Review attachments</BottomSheetTitle>
                <BottomSheetDescription>
                  Check the files selected for the next delivery.
                </BottomSheetDescription>
                <Stack>
                  {files.length ? (
                    <ul>
                      {files.map((file, index) => (
                        <li key={`${file.name}-${index}`}>{file.name}</li>
                      ))}
                    </ul>
                  ) : (
                    <Text>No attachments selected.</Text>
                  )}
                  <BottomSheetClose asChild>
                    <Button>Done reviewing</Button>
                  </BottomSheetClose>
                </Stack>
              </BottomSheetContent>
            </BottomSheet>
          </Stack>
        </Card>
      </Stack>
    </section>
  );
}
