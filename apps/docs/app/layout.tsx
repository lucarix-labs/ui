import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "@lucarix/ui/styles.css";
import "@lucarix/web-demo/playground.css";
import { DocsNavigation, DocsTheme } from "./docs-navigation";
import "./styles.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://ui.lucarix.com"),
  title: {
    default: "Lucarix UI — React and React Native components",
    template: "%s | Lucarix UI",
  },
  description:
    "Design React and React Native components in Lucarix UI Component Studio. Try advanced forms, customize themes, browse icons and copy TypeScript code.",
  icons: { icon: "/lucarix-icon.png" },
};

const repo = "https://github.com/lucarix-labs/ui";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <DocsTheme>
          <a className="skip-link" href="#main-content">
            Skip to content
          </a>
          <header className="site-header">
            <div className="docs-width masthead">
              <Link className="wordmark" href="/" prefetch={false}>
                Lucarix UI
              </Link>
              <DocsNavigation />
            </div>
          </header>
          <main id="main-content" tabIndex={-1}>
            {children}
          </main>
          <footer className="site-footer">
            <div className="docs-width footer-links">
              <a className="wordmark" href="/">
                Lucarix UI
              </a>
              <a href={repo + "/blob/main/LICENSE"}>MIT license</a>
              <a href={repo + "/blob/main/CHANGELOG.md"}>Changelog</a>
              <a href={repo + "/blob/main/CONTRIBUTING.md"}>Contribute</a>
              <a href={repo}>GitHub</a>
            </div>
          </footer>
        </DocsTheme>
      </body>
    </html>
  );
}
