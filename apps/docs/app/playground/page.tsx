import type { Metadata } from "next";
import { Playground } from "@lucarix/web-demo/playground";

export const metadata: Metadata = { title: "Playground" };

export default function Page() {
  return <Playground />;
}
