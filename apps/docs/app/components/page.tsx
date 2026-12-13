import type { Metadata } from "next";
import { CatalogSearch } from "../catalog-search";

export const metadata: Metadata = {
  title: "Component library",
  description:
    "Browse Lucarix UI by platform and category, with live React examples, React Native guides, and shared charts.",
};

export default function ComponentIndex() {
  return (
    <div className="docs-width reference">
      <h1>Components</h1>
      <p>
        Explore 63 web components, 54 native components and six shared charts.
        Components available on both platforms appear once.
      </p>
      <CatalogSearch />
    </div>
  );
}
