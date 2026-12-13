import { readFileSync } from "node:fs";
import { join } from "node:path";
import { components, platformFor } from "./catalog";
import { exampleCode } from "./example-code";

// Only ship the checked examples. Never compile or evaluate visitor input.
export function studioSources() {
  const sources: Record<string, { web?: string; native?: string }> = {};
  for (const [name] of components) {
    const side = platformFor(name);
    sources[name] = {
      ...(side === "native" ? {} : { web: exampleCode(name) }),
      ...(side === "web" ? {} : { native: exampleCode(name, true) }),
    };
  }
  const read = (file: string) =>
    readFileSync(join(process.cwd(), file), "utf8").replace(/\r/g, "");
  sources.ProjectForm = {
    web: read("app/studio-form.tsx"),
    native: read("../native-demo/StudioForm.tsx"),
  };
  return sources;
}
