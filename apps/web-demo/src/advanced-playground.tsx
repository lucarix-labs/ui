import { useState } from "react";
import {
  ActivityFeed,
  Button,
  Card,
  Carousel,
  CommandPalette,
  DataGrid,
  FeatureComparison,
  Heading,
  ImageGallery,
  KanbanBoard,
  NotificationCenter,
  PricingTable,
  ResizablePanel,
  SearchInput,
  SplitPane,
  Stack,
  SubscriptionCard,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  TreeView,
  VirtualList,
} from "@lucarix/ui";
import type {
  ActivityEntry,
  DataGridColumn,
  KanbanCard,
  NotificationEntry,
  PricingPlan,
} from "@lucarix/ui";
import { galleryImages } from "./advanced-photos";

const reports = [
  { id: "usage", name: "Usage summary", owner: "Avery", records: 128 },
  { id: "access", name: "Access review", owner: "Sam", records: 36 },
  { id: "billing", name: "Billing export", owner: "Avery", records: 204 },
  { id: "delivery", name: "Delivery log", owner: "Morgan", records: 72 },
  { id: "support", name: "Support digest", owner: "Sam", records: 18 },
];

const reportColumns: DataGridColumn<(typeof reports)[number]>[] = [
  { id: "name", label: "Report name", value: (row) => row.name },
  { id: "owner", label: "Owner", value: (row) => row.owner },
  { id: "records", label: "Records", value: (row) => row.records },
];

const logEntries = Array.from({ length: 5000 }, (_, index) => ({
  id: index + 1,
  name: `Event ${index + 1} · Import processed`,
}));

const commands = [
  {
    id: "export",
    label: "Export workspace report",
    keywords: ["download", "csv"],
  },
  { id: "activity", label: "View workspace activity", keywords: ["history"] },
  { id: "archive", label: "Archive workspace", disabled: true },
];

const folders = [
  {
    id: "reports",
    label: "Reports",
    children: [
      { id: "daily", label: "Daily exports" },
      { id: "monthly", label: "Monthly summaries" },
    ],
  },
  {
    id: "assets",
    label: "Assets",
    children: [{ id: "photos", label: "Photo library" }],
  },
];

const stages = [
  { id: "queue", label: "Queued" },
  { id: "review", label: "In review" },
  { id: "done", label: "Done" },
];
const initialCards: KanbanCard[] = [
  {
    id: "access",
    label: "Review access requests",
    columnId: "queue",
    description: "Check workspace permissions.",
  },
  { id: "summaries", label: "Prepare monthly summary", columnId: "review" },
  { id: "billing", label: "Reconcile invoices", columnId: "done" },
];

const plans: PricingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    price: "$0",
    interval: "month",
    features: ["1 workspace", "Weekly reports"],
  },
  {
    id: "team",
    name: "Team",
    price: "$24",
    interval: "month",
    features: ["5 workspaces", "Daily reports", "CSV exports"],
    highlight: "For teams",
  },
];

const initialActivity: ActivityEntry[] = [
  {
    id: "workspace",
    title: "Workspace created",
    description: "Starter plan activated.",
    time: { dateTime: "2026-11-27", label: "November 27" },
  },
];
const initialNotifications: NotificationEntry[] = [
  {
    id: "weekly",
    title: "Weekly report ready",
    description: "Usage and export totals are available.",
  },
  {
    id: "invite",
    title: "Workspace invitation accepted",
    description: "Avery joined the workspace.",
  },
];

function ReportExamples() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [command, setCommand] = useState("");
  return (
    <Stack gap="md">
      <Stack direction="row" align="center" wrap>
        <CommandPalette
          commands={commands}
          shortcut
          onSelect={(id) => {
            setCommand(
              id === "export"
                ? "Workspace report queued."
                : "Workspace activity opened.",
            );
          }}
          trigger={<Button variant="outline">Open command palette</Button>}
        />
        {command && <Text role="status">{command}</Text>}
      </Stack>
      <SearchInput
        aria-label="Filter workspace reports"
        value={query}
        onValueChange={setQuery}
      />
      <DataGrid
        caption="Workspace reports"
        rows={reports}
        columns={reportColumns}
        query={query}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name}
        pageSize={3}
        selectable
        selectedIds={selected}
        onSelectionChange={setSelected}
      />
      <Text role="status">
        {selected.length} {selected.length === 1 ? "report" : "reports"}{" "}
        selected
      </Text>
      <Heading as="h3" size="sm">
        Import events
      </Heading>
      <VirtualList
        label="Import history"
        items={logEntries}
        height={176}
        rowHeight={44}
        getKey={(event) => event.id}
        renderItem={(event) => event.name}
      />
    </Stack>
  );
}

function WorkflowExamples() {
  const [cards, setCards] = useState(initialCards);
  const [folder, setFolder] = useState("Choose a folder");
  return (
    <Stack gap="lg">
      <KanbanBoard
        label="Review workflow"
        cards={cards}
        columns={stages}
        onMove={(id, columnId, beforeId) => {
          setCards((previous) => {
            const moved = previous.find((card) => card.id === id);
            if (!moved) return previous;
            const next = previous.filter((card) => card.id !== id);
            const index = next.findIndex((card) => card.id === beforeId);
            next.splice(index < 0 ? next.length : index, 0, {
              ...moved,
              columnId,
            });
            return next;
          });
        }}
      />
      <Heading as="h3" size="sm">
        Workspace explorer
      </Heading>
      <SplitPane
        label="Resize folders pane"
        defaultPosition={45}
        primary={
          <div className="advanced-pane">
            <TreeView
              label="Workspace folders"
              nodes={folders}
              defaultExpandedIds={["reports"]}
              onSelectionChange={(id) => {
                const node = folders
                  .flatMap((branch) => [branch, ...branch.children])
                  .find((entry) => entry.id === id);
                setFolder(node?.label ?? "Choose a folder");
              }}
            />
          </div>
        }
        secondary={
          <div className="advanced-pane">
            <Heading as="h3" size="sm">
              Current folder
            </Heading>
            <Text role="status">{folder}</Text>
          </div>
        }
      />
      <ResizablePanel
        label="Resize export summary"
        defaultSize={220}
        minSize={140}
        maxSize={320}
      >
        <div className="advanced-pane">
          <Heading as="h3" size="sm">
            Export summary
          </Heading>
          <Text>Three files ready for review.</Text>
        </div>
      </ResizablePanel>
    </Stack>
  );
}

function MediaExamples() {
  return (
    <Stack gap="lg">
      <Carousel
        label="Mission highlights"
        slides={[
          {
            id: "apollo",
            label: "Apollo 17",
            content: (
              <Stack gap="xs">
                <Heading as="h3" size="sm">
                  Apollo 17
                </Heading>
                <Text>
                  The last crewed lunar landing of the Apollo program.
                </Text>
              </Stack>
            ),
          },
          {
            id: "clementine",
            label: "Clementine",
            content: (
              <Stack gap="xs">
                <Heading as="h3" size="sm">
                  Clementine
                </Heading>
                <Text>Mapped the surface of the Moon from orbit.</Text>
              </Stack>
            ),
          },
          {
            id: "mars",
            label: "Mars Global Surveyor",
            content: (
              <Stack gap="xs">
                <Heading as="h3" size="sm">
                  Mars Global Surveyor
                </Heading>
                <Text>Captured global views of the Martian surface.</Text>
              </Stack>
            ),
          },
        ]}
      />
      <Heading as="h3" size="sm">
        Spaceflight photographs
      </Heading>
      <ImageGallery label="Spaceflight photographs" images={galleryImages} />
      <Text size="sm">Photographs courtesy of NASA and NASA/JPL.</Text>
    </Stack>
  );
}

function BillingExamples() {
  const [planId, setPlanId] = useState("starter");
  const [notifications, setNotifications] = useState(initialNotifications);
  const [activity, setActivity] = useState(initialActivity);
  const [managing, setManaging] = useState(false);
  const plan = plans.find(({ id }) => id === planId) ?? plans[0]!;
  return (
    <Stack gap="lg">
      <Stack direction="row" justify="between" align="center" wrap>
        <Heading as="h3" size="sm">
          Account overview
        </Heading>
        <NotificationCenter
          notifications={notifications}
          onRead={(id) =>
            setNotifications((list) =>
              list.map((entry) =>
                entry.id === id ? { ...entry, read: true } : entry,
              ),
            )
          }
          onReadAll={() =>
            setNotifications((list) =>
              list.map((entry) => ({ ...entry, read: true })),
            )
          }
        />
      </Stack>
      <SubscriptionCard
        plan={plan.name}
        status="Active"
        tone="success"
        renewal={{ dateTime: "2026-12-27", label: "December 27" }}
        onManage={() => setManaging((current) => !current)}
      />
      {managing && (
        <Text role="status">Choose a plan below to update this workspace.</Text>
      )}
      <PricingTable
        label="Workspace pricing"
        plans={plans}
        selectedId={planId}
        onSelect={(id) => {
          const next = plans.find((entry) => entry.id === id);
          if (!next) return;
          setPlanId(id);
          setActivity((entries) => [
            {
              id: `plan-${entries.length}`,
              title: `Switched to ${next.name}`,
              description: "Workspace subscription updated.",
            },
            ...entries,
          ]);
        }}
      />
      <FeatureComparison
        caption="Plan comparison"
        columns={plans.map(({ id, name }) => ({ id, label: name }))}
        features={[
          {
            id: "workspaces",
            label: "Workspaces",
            values: { starter: "1", team: "5" },
          },
          {
            id: "reports",
            label: "Report frequency",
            values: { starter: "Weekly", team: "Daily" },
          },
          {
            id: "csv",
            label: "CSV exports",
            values: { starter: false, team: true },
          },
        ]}
      />
      <ActivityFeed label="Workspace activity" entries={activity} />
    </Stack>
  );
}

export function AdvancedPlayground() {
  return (
    <section id="advanced-components" aria-labelledby="advanced-title">
      <Card>
        <Stack gap="lg">
          <Stack gap="xs">
            <Heading id="advanced-title" as="h2" size="lg">
              Advanced web components
            </Heading>
            <Text>
              Explore data, review workflows, browse images, and manage a
              workspace subscription.
            </Text>
          </Stack>
          <Tabs defaultValue="reports">
            <TabsList
              aria-label="Advanced component examples"
              className="advanced-tabs"
            >
              <TabsTrigger value="reports">Reports</TabsTrigger>
              <TabsTrigger value="workflow">Workflow</TabsTrigger>
              <TabsTrigger value="media">Media</TabsTrigger>
              <TabsTrigger value="billing">Billing</TabsTrigger>
            </TabsList>
            <TabsContent value="reports">
              <ReportExamples />
            </TabsContent>
            <TabsContent value="workflow">
              <WorkflowExamples />
            </TabsContent>
            <TabsContent value="media">
              <MediaExamples />
            </TabsContent>
            <TabsContent value="billing">
              <BillingExamples />
            </TabsContent>
          </Tabs>
        </Stack>
      </Card>
    </section>
  );
}
