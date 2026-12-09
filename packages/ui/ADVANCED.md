# Advanced web components

Import these components from `@lucarix/ui`. Load `@lucarix/ui/styles.css` once and place the examples inside the web `ThemeProvider`. In a Next.js app, put examples with interactive callbacks in a Client Component.

Run `npm run dev -w @lucarix/web-demo` after building the workspace packages. Open **Advanced web components** to try the Reports, Workflow, Media, and Billing examples. The [playground source](../../apps/web-demo/src/advanced-playground.tsx) shows how each example manages state.

## Reports

```tsx
import { Button, CommandPalette, DataGrid, VirtualList } from "@lucarix/ui";

const reports = [
  { id: "usage", label: "Usage", records: 24 },
  { id: "exports", label: "Exports", records: 108 },
];

export function Reports() {
  return (
    <>
      <CommandPalette
        commands={[
          { id: "print", label: "Print this page", keywords: ["report"] },
        ]}
        onSelect={() => window.print()}
        trigger={<Button>Open commands</Button>}
        shortcut
      />
      <DataGrid
        caption="Workspace reports"
        rows={reports}
        columns={[
          { id: "label", label: "Report", value: (row) => row.label },
          { id: "records", label: "Records", value: (row) => row.records },
        ]}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.label}
        selectable
        pageSize={10}
      />
      <VirtualList
        label="Report counts"
        items={reports}
        height={160}
        rowHeight={40}
        getKey={(row) => row.id}
        renderItem={(row) => `${row.label} · ${row.records}`}
      />
    </>
  );
}
```

Each DataGrid column supplies a sortable and filterable `value`. Use `render` for a custom cell and `sortable: false` for action columns. Pass `query` to filter the supplied rows and control sorting or selection with `sort` and `selectedIds` plus their callbacks. Selection follows stable row IDs across pages. The header checkbox applies to the displayed page.

CommandPalette supports labels, descriptions, keywords, disabled commands, and an optional Ctrl+K or Command+K shortcut. Scope the shortcut to one mounted palette per page. The virtual list uses fixed pixel row and viewport heights. Keep row content within that height and supply stable keys. [W3C combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)

## Workflow

```tsx
import { useState } from "react";
import { KanbanBoard, ResizablePanel, SplitPane, TreeView } from "@lucarix/ui";
import type { KanbanCard } from "@lucarix/ui";

const columns = [
  { id: "queue", label: "Queued" },
  { id: "done", label: "Done" },
];

export function Workflow() {
  const [cards, setCards] = useState<KanbanCard[]>([
    { id: "review", label: "Review draft", columnId: "queue" },
  ]);

  return (
    <>
      <KanbanBoard
        label="Review workflow"
        columns={columns}
        cards={cards}
        onMove={(id, columnId, beforeId) => {
          setCards((current) => {
            const card = current.find((item) => item.id === id);
            if (!card) return current;
            const next = current.filter((item) => item.id !== id);
            const index = next.findIndex((item) => item.id === beforeId);
            next.splice(index < 0 ? next.length : index, 0, {
              ...card,
              columnId,
            });
            return next;
          });
        }}
      />
      <SplitPane
        label="Resize folders"
        primary={
          <TreeView
            label="Folders"
            nodes={[
              {
                id: "reports",
                label: "Reports",
                children: [{ id: "daily", label: "Daily reports" }],
              },
            ]}
          />
        }
        secondary={<p>Select a folder to browse its contents.</p>}
      />
      <ResizablePanel label="Resize preview" minSize={160} maxSize={400}>
        <p>Draft preview</p>
      </ResizablePanel>
    </>
  );
}
```

DragAndDrop is the underlying component. Use it directly with `targets` and `items` containing `targetId` when column terminology is unsuitable. On drop, `onMove(itemId, targetId, beforeId)` asks the app to update its data. An omitted `beforeId` indicates an append. Each item's destination select supports keyboard and touch input.

TreeView separates keyboard focus from selection. Use arrow keys to expand or navigate, Home and End to jump, and Enter or Space to select. Use unique IDs across the entire tree. SplitPane represents the primary pane as a percentage. ResizablePanel uses pixels. Both accept `orientation="vertical"` for adjustment along the block axis and expose keyboard-operable separators. [W3C tree view pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/) · [W3C window splitter pattern](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/)

## Media

```tsx
import { Carousel, ImageGallery } from "@lucarix/ui";

export function Media() {
  return (
    <>
      <Carousel
        label="Highlights"
        slides={[
          { id: "moon", label: "Moon", content: <p>Lunar surface maps</p> },
          {
            id: "mars",
            label: "Mars",
            content: <p>Global color observations</p>,
          },
        ]}
      />
      <ImageGallery
        label="Photo library"
        images={[
          { id: "moon", src: "/photos/moon.jpg", alt: "Near side of the Moon" },
          {
            id: "mars",
            src: "/photos/mars.jpg",
            alt: "Global color view of Mars",
          },
        ]}
      />
    </>
  );
}
```

Supply your own photo URLs and optionally smaller `thumbnailSrc` URLs. Gallery images open in a modal with previous and next controls and return focus to the thumbnail on close. A Carousel can use a controlled `index` and `onIndexChange` or start at `defaultIndex`. Its slides advance through buttons or the arrow keys while the slide is focused.

The local playground includes NASA/JPL's [Clementine Moon photograph](https://images.nasa.gov/details/PIA00302) and [Mars Global Surveyor photograph](https://images.nasa.gov/details/PIA00407), used under the [NASA media guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/).

## Billing and account tools

```tsx
import { useState } from "react";
import {
  ActivityFeed,
  FeatureComparison,
  NotificationCenter,
  PricingTable,
  SubscriptionCard,
} from "@lucarix/ui";

const plans = [
  { id: "starter", name: "Starter", price: "$0", features: ["Weekly reports"] },
  {
    id: "team",
    name: "Team",
    price: "$24",
    interval: "month",
    features: ["Daily reports"],
  },
];

export function Billing() {
  const [planId, setPlanId] = useState("starter");
  const [read, setRead] = useState(false);
  const planName = plans.find((plan) => plan.id === planId)?.name ?? "Starter";
  return (
    <>
      <NotificationCenter
        notifications={[{ id: "report", title: "Weekly report ready", read }]}
        onRead={() => setRead(true)}
        onReadAll={() => setRead(true)}
      />
      <SubscriptionCard plan={planName} status="Active" tone="success" />
      <PricingTable
        label="Workspace plans"
        plans={plans}
        selectedId={planId}
        onSelect={setPlanId}
      />
      <FeatureComparison
        caption="Reporting frequency"
        columns={plans.map(({ id, name }) => ({ id, label: name }))}
        features={[
          {
            id: "daily",
            label: "Daily reports",
            values: { starter: false, team: true },
          },
        ]}
      />
      <ActivityFeed
        label="Workspace activity"
        entries={[{ id: "plan", title: `${planName} plan active` }]}
      />
    </>
  );
}
```

PricingTable renders a PricingCard per plan. Use PricingCard on its own for a single offer. Prices and intervals are display strings. FeatureComparison accepts text or boolean values, and marks absent values unavailable. Feed entries and subscription dates accept machine-readable `dateTime` and localized `label` strings. Your application owns plan changes, notifications, and persistence.

## API reference

Each component exports a matching `Props` type. `DataGridProps<Row>` and `VirtualListProps<Item>` infer the item type from the supplied data. The package supports React 18 and 19 and Next.js App Router with interactive state in Client Components.

| Component            | Data and state                                                                                            |
| -------------------- | --------------------------------------------------------------------------------------------------------- |
| `DataGrid`           | `DataGridColumn<Row>`, `DataGridSort`, `sort` or `defaultSort`, and `selectedIds` or `defaultSelectedIds` |
| `VirtualList`        | `items`, `getKey`, `renderItem`, `height`, `rowHeight`, and `overscan`                                    |
| `CommandPalette`     | `PaletteCommand`, `onSelect`, `open` or `defaultOpen`, optional `shortcut` and trigger                    |
| `TreeView`           | `TreeNode`, `expandedIds` or `defaultExpandedIds`, and `selectedId` or `defaultSelectedId`                |
| `DragAndDrop`        | `DraggableItem`, `DropTarget`, and `MoveItemHandler`                                                      |
| `KanbanBoard`        | `KanbanCard`, `DropTarget`, and `MoveItemHandler`                                                         |
| `Carousel`           | `CarouselSlide`, `index` or `defaultIndex`, and optional `loop`                                           |
| `ImageGallery`       | `GalleryImage`, `imageId` or `defaultImageId`, and `onImageChange`                                        |
| `SplitPane`          | `primary`, `secondary`, `orientation`, `position` or `defaultPosition`, and `min` and `max`               |
| `ResizablePanel`     | `children`, `orientation`, `size` or `defaultSize`, and `minSize` and `maxSize`                           |
| `PricingCard`        | `PricingPlan`, optional `selected` and `onSelect`, and the plan’s optional `highlight`                    |
| `PricingTable`       | `PricingPlan[]`, `selectedId`, and `onSelect`                                                             |
| `FeatureComparison`  | `ComparisonColumn`, `ComparisonFeature`, and labels for availability                                      |
| `SubscriptionCard`   | `plan`, `status`, tone, renewal date, and optional management action                                      |
| `ActivityFeed`       | `ActivityEntry`, `label`, and an optional empty-state label                                               |
| `NotificationCenter` | `NotificationEntry`, `onRead`, `onReadAll`, and labels for actions and counts                             |

DataGrid sorts, filters, and paginates the rows supplied to it. DragAndDrop handles one board at a time. VirtualList is best suited to equal-height rows such as activity or import logs.
