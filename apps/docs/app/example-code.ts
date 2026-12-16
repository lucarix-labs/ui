import { readFileSync } from "node:fs";
import { join } from "node:path";

// The visible snippets come from type-checked demos, never from evaluating user input.
// Each example is a self-contained exported function with an unindented closing brace.
const web = readFileSync(join(process.cwd(), "app/web-examples.tsx"), "utf8");
const native = readFileSync(
  join(process.cwd(), "../native-demo/ReferenceExamples.tsx"),
  "utf8",
);

export function exampleCode(name: string, isNative = false) {
  const source = isNative ? native : web;
  const match = source.match(
    new RegExp(
      "^export function " + name + "Example\\(\\) ?\\{[\\s\\S]*?^\\}",
      "m",
    ),
  );
  if (!match) throw new Error("Missing example for " + name);
  const body = match[0];
  const safeArea = body.includes("useSafeAreaInsets");
  const example =
    "<UI.ThemeProvider><" + name + "Example /></UI.ThemeProvider>";
  return [
    !isNative && '"use client";',
    body.includes("useState") && 'import { useState } from "react";',
    isNative
      ? 'import * as UI from "@lucarix/native";'
      : 'import * as UI from "@lucarix/ui";',
    body.includes("useForm(") &&
      'import { bindInput, useForm } from "@lucarix/forms";',
    body.includes("<Motion ") &&
      (isNative
        ? 'import { Motion } from "@lucarix/motion/native";'
        : 'import { Motion } from "@lucarix/motion";'),
    body.includes("Charts.") &&
      (isNative
        ? 'import * as Charts from "@lucarix/charts/native";'
        : 'import * as Charts from "@lucarix/charts";'),
    body.includes("RotateCcw") &&
      (isNative
        ? 'import { RotateCcw } from "@lucarix/icons/native";'
        : 'import { RotateCcw } from "@lucarix/icons";'),
    body.includes("pickFiles") &&
      'import {pick,errorCodes,isErrorWithCode} from "@react-native-documents/picker";',
    body.includes("ScrollView") && 'import { ScrollView } from "react-native";',
    safeArea &&
      'import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";',
    !isNative && 'import "@lucarix/ui/styles.css";',
    "\n" + body,
    "\nexport default function Example() {",
    "  return " +
      (safeArea
        ? "<SafeAreaProvider>" + example + "</SafeAreaProvider>"
        : example) +
      ";",
    "}",
  ]
    .filter(Boolean)
    .join("\n");
}
