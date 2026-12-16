import type { Metadata } from "next";
import { Fragment } from "react";
import { notFound } from "next/navigation";
import {
  components,
  extendedComponents,
  platformFor,
  slugify,
} from "../../catalog";
import { props } from "../../props";
import { CopyCode } from "../../copy-code";
import { ReferencePreview } from "../../reference-preview";
import { exampleCode } from "../../example-code";

export const dynamicParams = false;
export function generateStaticParams() {
  return components.map(([name]) => ({ slug: slugify(name) }));
}
interface PageProps {
  params: Promise<{ slug: string }>;
}
async function entry({ params }: PageProps) {
  const { slug } = await params;
  return components.find(([name]) => slugify(name) === slug) ?? notFound();
}
export async function generateMetadata(page: PageProps): Promise<Metadata> {
  const [title, , description] = await entry(page);
  return { title, description };
}

export default async function Page(page: PageProps) {
  const [name, group, summary] = await entry(page);
  const platform = platformFor(name);
  const isChart = group === "Charts";
  const extended = extendedComponents.some(([component]) => component === name);
  const repo = "https://github.com/lucarix-labs/ui/blob/main/packages/";
  const nativeGuide =
    name === "Motion"
      ? "motion/README.md"
      : isChart
        ? "charts/README.md"
        : platform === "native"
          ? "native/ADVANCED.md"
          : extended
            ? "native/EXTENDED.md"
            : "native/FOUNDATION.md";
  const anchor = isChart
    ? "#charts"
    : platform === "web"
      ? "#advanced-components"
      : extended
        ? "#extended-components"
        : "";
  return (
    <article className="docs-width reference">
      <a href="/components/">All components</a>
      <h1>
        {name.split(/(?<=[a-z])(?=[A-Z])/).map((part, index) => (
          <Fragment key={index}>
            {index > 0 && <wbr />}
            {part}
          </Fragment>
        ))}
      </h1>
      <p>{summary}</p>
      <h2>{platform === "native" ? "React Native example" : "Example"}</h2>
      {platform === "native" ? (
        <CopyCode code={exampleCode(name, true)} label="React Native · TSX" />
      ) : (
        <ReferencePreview name={name} code={exampleCode(name)} />
      )}
      {name === "ImageGallery" && (
        <p>
          Place the <a href="/moon.jpg">Moon</a> and{" "}
          <a href="/mars.jpg">Mars</a> images in your public folder, or use your
          own files. Images courtesy of NASA/JPL.
        </p>
      )}
      <h2>Key props</h2>
      <table aria-label={name + " key props"}>
        <thead>
          <tr>
            <th scope="col">Prop</th>
            <th scope="col">Use</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(props[name]).map(([key, note]) => (
            <tr key={key}>
              <th scope="row">
                <code>{key}</code>
              </th>
              <td>{note}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Platform notes</h2>
      {platform !== "native" && (
        <p>
          Use{" "}
          <code>
            {name === "Motion"
              ? "@lucarix/motion"
              : isChart
                ? "@lucarix/charts"
                : "@lucarix/ui"}
          </code>{" "}
          in React or Next.js. The example includes the theme provider and
          stylesheet.
        </p>
      )}
      {platform !== "web" && (
        <p>
          React Native CLI and Expo use{" "}
          <code>
            {name === "Motion"
              ? "@lucarix/motion/native"
              : isChart
                ? "@lucarix/charts/native"
                : "@lucarix/native"}
          </code>
          .{" "}
          {isChart
            ? "Install react-native-svg in the mobile app. "
            : platform === "both"
              ? "Native event and layout props can differ from the web example. "
              : ""}
          <a href={repo + nativeGuide}>React Native API and examples</a>
        </p>
      )}
      {platform === "native" ? (
        <a className="primary-link" href="/examples/#native">
          View the Android example
        </a>
      ) : (
        <a className="primary-link" href={"/playground/" + anchor}>
          Open the playground
        </a>
      )}
    </article>
  );
}
