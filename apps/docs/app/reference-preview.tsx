"use client";

import * as demos from "./web-examples";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@lucarix/ui";
import { CopyCode } from "./copy-code";

export function ReferencePreview({
  name,
  code,
}: {
  name: string;
  code: string;
}) {
  const Demo = demos[(name + "Example") as keyof typeof demos];
  return (
    <Tabs defaultValue="preview" className="reference-example">
      <TabsList aria-label="Component example">
        <TabsTrigger value="preview">Preview</TabsTrigger>
        <TabsTrigger value="source">Code</TabsTrigger>
      </TabsList>
      <TabsContent value="preview" forceMount>
        <div className="example-stage">
          <Demo />
        </div>
      </TabsContent>
      <TabsContent value="source">
        <CopyCode label={name + ".tsx"} code={code} />
      </TabsContent>
    </Tabs>
  );
}
