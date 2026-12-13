"use client";

import { ArrowRight } from "@lucarix/icons";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@lucarix/ui";
import {
  CalendarExample,
  CommandPaletteExample,
  DataGridExample,
  DialogExample,
  KanbanBoardExample,
} from "./web-examples";
import { FieldStudio } from "./field-studio";
import { CopyCode } from "./copy-code";
import { slugify } from "./catalog";
import styles from "./showcase.module.css";

const demos = {
  Calendar: CalendarExample,
  DataGrid: DataGridExample,
  KanbanBoard: KanbanBoardExample,
  Dialog: DialogExample,
  CommandPalette: CommandPaletteExample,
};

export function ComponentShowcase({
  examples,
}: {
  examples: { name: keyof typeof demos; code: string }[];
}) {
  return (
    <Tabs className={styles.showcase} defaultValue="fields">
      <div className={styles.toolbar}>
        <TabsList aria-label="Featured components">
          <TabsTrigger value="fields">Form fields</TabsTrigger>
          {examples.map(({ name }) => (
            <TabsTrigger key={name} value={name}>
              {name === "KanbanBoard"
                ? "Kanban"
                : name === "CommandPalette"
                  ? "Commands"
                  : name}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      <TabsContent value="fields" className={styles.studio}>
        <FieldStudio />
      </TabsContent>
      {examples.map(({ name, code }) => {
        const Demo = demos[name];
        return (
          <TabsContent key={name} value={name} className={styles.panel}>
            <div className={styles.preview}>
              <Demo />
            </div>
            <CopyCode code={code} label={name + ".tsx"} />
            <a
              className="text-link"
              href={"/components/" + slugify(name) + "/"}
            >
              {name} API <ArrowRight size={16} />
            </a>
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
