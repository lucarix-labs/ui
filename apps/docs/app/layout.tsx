import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "@lucarix/ui/styles.css";
import "@lucarix/web-demo/playground.css";
import { DocsNavigation } from "./docs-navigation";
import "./styles.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://ui.lucarix.com"),
  title: { default: "Lucarix UI", template: "%s | Lucarix UI" },
  description:
    "Shared design tokens and accessible foundation components for React, Next.js, and React Native.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <header className="site-header">
          <div className="masthead">
            <Link className="wordmark" href="/">
              Lucarix UI
            </Link>
            <DocsNavigation />
          </div>
        </header>
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
      </body>
    </html>
  );
}
