import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  advancedComponents,
  components,
  extendedComponents,
  slugify,
} from "../../catalog";

export const dynamicParams = false;
export function generateStaticParams() {
  return components.map(([name]) => ({ slug: slugify(name) }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const match = components.find(([name]) => slugify(name) === slug);
  return match ? { title: match[0], description: match[2] } : {};
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const match = components.find(([name]) => slugify(name) === slug);
  if (!match) notFound();
  const [name, group, summary, example] = match;
  const extended = extendedComponents.some(([component]) => component === name);
  const advanced = advancedComponents.some(([component]) => component === name);
  const exampleSection = advanced
    ? "#advanced-components"
    : extended
      ? "#extended-components"
      : "";
  return (
    <article className="docs-width reference">
      <Link href="/#components">All components</Link>
      <h1>{name}</h1>
      <p>{summary}</p>
      <h2>Usage</h2>
      <pre>
        <code>{example}</code>
      </pre>
      <h2>Platform notes</h2>
      {extended || advanced ? (
        <p>
          Import this web component from <code>@lucarix/ui</code> in React or
          Next.js.
        </p>
      ) : (
        <p>
          Import the web component from <code>@lucarix/ui</code> and use the
          React Native API from <code>@lucarix/native</code>.{" "}
          {group === "Forms"
            ? "Native forms use accessibilityLabel and React state for validation and submission."
            : "Host elements and style props follow the platform."}
        </p>
      )}
      <Link className="primary-link" href={`/playground/${exampleSection}`}>
        Open the playground
      </Link>
    </article>
  );
}
