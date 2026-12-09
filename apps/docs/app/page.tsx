import Link from "next/link";
import { CatalogSearch } from "./catalog-search";
import { ReportSettingsPreview } from "./report-settings-preview";
import styles from "./home.module.css";

export default function Page() {
  return (
    <div className={styles.home}>
      <div className={styles.heroBand}>
        <section
          className={`docs-width ${styles.hero}`}
          aria-labelledby="home-title"
        >
          <div className={styles.heroCopy}>
            <h1 id="home-title">
              Build with <span>Lucarix UI</span>
            </h1>
            <p>
              One set of design tokens and 25 foundation components for React,
              Next.js, and React Native.
            </p>
            <div className={styles.heroActions}>
              <Link className="primary-link" href="/playground/">
                Try the playground
              </Link>
              <Link className={styles.secondaryAction} href="#components">
                Browse components
              </Link>
            </div>
          </div>
          <ReportSettingsPreview />
        </section>
      </div>
      <div className={`docs-width ${styles.content}`}>
        <section id="start" tabIndex={-1}>
          <h2>Get started</h2>
          <div className="guide-columns">
            <div>
              <h3>React and Next.js</h3>
              <pre>
                <code>npm install @lucarix/ui</code>
              </pre>
              <p>
                Import <code>@lucarix/ui/styles.css</code> once and wrap the app
                in <code>ThemeProvider</code>. In App Router, call theme hooks
                from Client Components.
              </p>
            </div>
            <div>
              <h3>React Native CLI and Expo</h3>
              <pre>
                <code>npm install @lucarix/native</code>
              </pre>
              <p>
                Use React Native 0.88 with a compatible React 19.3 release. Wrap
                screens in the native <code>ThemeProvider</code> and use native
                labels on inputs.
              </p>
            </div>
          </div>
          <p>
            For local development, run <code>npm install</code> and{" "}
            <code>npm run build</code> at the monorepo root.
          </p>
        </section>
        <section id="components" tabIndex={-1}>
          <h2>Components and API</h2>
          <CatalogSearch />
        </section>
        <section id="examples">
          <h2>Examples</h2>
          <p>
            The <Link href="/playground/">delivery settings example</Link>{" "}
            combines forms, tabs, dialogs, toasts, and a theme builder. It can
            serve as a starting layout for a settings screen. The React Native
            playground demonstrates the same workflow.
          </p>
        </section>
        <section id="accessibility">
          <h2>Accessibility</h2>
          <p>
            Label all controls, use the page’s heading order, and preserve focus
            indicators. Test keyboard and screen-reader navigation on the web
            and TalkBack and VoiceOver in mobile consumers. Recheck contrast
            after changing colors.
          </p>
        </section>
        <section id="roadmap">
          <h2>Changelog and roadmap</h2>
          <p>
            Version 0.1.0 establishes shared tokens, theme providers, and the
            web and native foundation catalog. Shared icons and reusable hooks
            are available in the workspace. The extended web catalog adds
            layout, scheduling, navigation, overlays and form controls. Advanced
            web examples cover data tables, workflows, galleries and SaaS
            account tools.
          </p>
        </section>
        <section id="contributing">
          <h2>Contributing</h2>
          <p>
            Use Node.js 24 and npm 11. Run <code>npm test</code> and the
            workspace type and lint checks. Add examples and tests alongside
            component changes.
          </p>
        </section>
      </div>
    </div>
  );
}
