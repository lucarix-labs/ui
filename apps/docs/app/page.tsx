import Image from "next/image";
import { ArrowRight } from "@lucarix/icons";
import { ReportSettingsPreview } from "./report-settings-preview";
import { CopyCode } from "./copy-code";
import { ComponentShowcase } from "./component-showcase";
import { ComponentStudio } from "./component-studio";
import { studioSources } from "./studio-sources";
import { exampleCode } from "./example-code";
import styles from "./home.module.css";

const setup = `git clone https://github.com/lucarix-labs/ui.git
cd ui
npm ci
npm run build
npm run dev -w @lucarix/docs`;

export default function Page() {
  return (
    <>
      <ComponentStudio sources={studioSources()} />
      <div className={styles.band}>
        <section
          className={`docs-width ${styles.hero}`}
          aria-labelledby="system-title"
        >
          <div className={styles.intro}>
            <h2 id="system-title">
              Build for web
              <br />
              <span>
                and mobile.
                <svg
                  viewBox="0 0 220 15"
                  aria-hidden="true"
                  preserveAspectRatio="none"
                >
                  <path
                    fill="currentColor"
                    d="M2 10C57 0 147 -3 216 6Q222 8 217 12C150 6 58 8 5 14Q-2 14 2 10Z"
                  />
                </svg>
              </span>
            </h2>
            <p>
              One open-source design system for React, Next.js and React Native.
              Try the report settings, then explore the components behind it.
            </p>
            <div className={styles.actions}>
              <a className="primary-link" href="/components/">
                Browse components <ArrowRight size={18} />
              </a>
              <a className="secondary-link" href="#components">
                <svg
                  viewBox="0 0 24 24"
                  width="17"
                  height="17"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinejoin="round"
                >
                  <path d="M6 3.5 20 12 6 20.5Z" />
                </svg>
                Customize a form
              </a>
            </div>
            <div className={styles.platforms}>
              <a href="/components/?platform=web">65 web components</a>
              <a href="/components/?platform=native">56 native components</a>
              <a href="https://github.com/lucarix-labs/ui/blob/main/LICENSE">
                MIT license
              </a>
            </div>
          </div>
          <ReportSettingsPreview />
        </section>
      </div>
      <section
        className={`docs-width ${styles.discover}`}
        id="components"
        aria-labelledby="try-heading"
      >
        <div className={styles.sectionHead}>
          <h2 id="try-heading">Try the components</h2>
          <a className="text-link" href="/components/">
            View all components <ArrowRight size={17} />
          </a>
        </div>
        <ComponentShowcase
          examples={(
            [
              "Calendar",
              "DataGrid",
              "KanbanBoard",
              "Dialog",
              "CommandPalette",
            ] as const
          ).map((name) => ({ name, code: exampleCode(name) }))}
        />
      </section>
      <section
        className={`docs-width ${styles.mobileDemo}`}
        aria-labelledby="mobile-heading"
      >
        <div className={styles.screens}>
          <Image
            src="/android-inbox.png"
            width={1080}
            height={2340}
            unoptimized
            alt="Android report inbox with native row actions"
          />
          <Image
            src="/android-charts.png"
            width={1080}
            height={2340}
            unoptimized
            alt="Android chart playground with two trend charts"
          />
        </div>
        <div>
          <h2 id="mobile-heading">Inside the Android demo</h2>
          <p>
            Swipe to reveal actions, pull to refresh the inbox or compare
            reports on a smaller screen. Both screens use{" "}
            <code>@lucarix/native</code> and the same theme tokens as the web
            library.
          </p>
          <div className={styles.actions}>
            <a className="secondary-link" href="/examples/#native">
              See the native examples <ArrowRight size={17} />
            </a>
          </div>
        </div>
      </section>
      <section
        className={styles.setup}
        id="start"
        tabIndex={-1}
        aria-labelledby="setup-heading"
      >
        <div className={`docs-width ${styles.columns}`}>
          <div>
            <h2 id="setup-heading">Get started locally</h2>
            <p>
              Lucarix UI is in preview. The packages are available from source
              while we prepare the first npm release.
            </p>
            <p>
              Use Node.js 24 and npm 11. Run these commands to open the docs and
              playground on your machine.
            </p>
            <a
              className="text-link"
              href="https://github.com/lucarix-labs/ui/tree/main/apps/native-demo"
            >
              Set up the React Native demo <ArrowRight size={17} />
            </a>
          </div>
          <CopyCode code={setup} label="Terminal" />
        </div>
      </section>
    </>
  );
}
