import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight } from "@lucarix/icons";
import { CopyCode } from "../copy-code";
import { exampleCode } from "../example-code";

export const metadata: Metadata = { title: "Examples and templates" };

export default function Page() {
  return (
    <article className="docs-width reference">
      <h1>Examples and templates</h1>
      <p>
        Try a workflow in the web playground, then explore the React Native
        implementation.
      </p>
      <h2>Web examples</h2>
      <div className="example-links">
        {[
          [
            "Workspace dashboard",
            "/playground/#advanced-components",
            "Filter a report grid, move tasks or compare pricing plans.",
          ],
          [
            "Delivery settings",
            "/playground/",
            "Choose a theme, edit settings and review the save history.",
          ],
          [
            "Report charts",
            "/playground/#charts",
            "Switch between daily and weekly volumes and compare series.",
          ],
          [
            "Delivery form",
            "/playground/#forms",
            "Add recipients and test retry by entering blocked@example.test in both email fields.",
          ],
        ].map(([name, href, detail]) => (
          <a key={name} href={href}>
            <strong>{name}</strong>
            <span>{detail}</span>
            <ArrowRight size={18} />
          </a>
        ))}
      </div>
      <h2 id="native">React Native on Android</h2>
      <p>
        These screens come from the Lucarix demo on an Android 14 emulator. The
        example below shows how to start the inbox header.
      </p>
      <div className="native-pair">
        <Image
          src="/android-inbox.png"
          width={1080}
          height={2340}
          unoptimized
          alt="Report inbox with native app bar, row actions and review note"
        />
        <div>
          <CopyCode code={exampleCode("AppBar", true)} label="AppBar.tsx" />
          <a
            className="text-link"
            href="https://github.com/lucarix-labs/ui/blob/main/apps/native-demo/AdvancedPlayground.tsx"
          >
            Full inbox source <ArrowRight size={16} />
          </a>
        </div>
      </div>
      <h2>Shared charts</h2>
      <div className="native-pair">
        <Image
          src="/android-charts.png"
          width={1080}
          height={2340}
          unoptimized
          alt="Native trends tab showing line and area charts with daily report totals"
        />
        <div>
          <p>
            React and React Native use the same series keys and chart data.
            Import the native renderer from <code>@lucarix/charts/native</code>{" "}
            and install <code>react-native-svg</code> in the app.
          </p>
          <a className="text-link" href="/components/area-chart/">
            Try the web chart <ArrowRight size={16} />
          </a>
          <br />
          <a href="https://github.com/lucarix-labs/ui/blob/main/apps/native-demo/ChartsPlayground.tsx">
            Full native chart source
          </a>
        </div>
      </div>
    </article>
  );
}
