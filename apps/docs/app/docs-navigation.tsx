"use client";

import { Moon, Sun } from "@lucarix/icons";
import { IconButton, ThemeProvider, useTheme } from "@lucarix/ui";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const links = [
  { href: "/#start", label: "Get started" },
  { href: "/#studio", label: "Studio" },
  { href: "/components/", label: "Components" },
  { href: "/playground/", label: "Playground" },
  { href: "/examples/", label: "Examples" },
];

const fontFamily = {
  body: "Geist, system-ui, sans-serif",
  heading: "Geist, system-ui, sans-serif",
};
const surface = {
  typography: { fontFamily },
  colors: {
    surface: "#ffffff",
    foreground: "#18181d",
    foregroundMuted: "#565661",
    border: "#e5e5ea",
    surfaceMuted: "#f6f6f8",
  },
};
const overrides = {
  light: surface,
  dark: {
    typography: { fontFamily },
    colors: {
      surface: "#222229",
      foreground: "#faf9fc",
      foregroundMuted: "#c1bfcb",
      background: "#17171d",
      border: "#3c3c45",
      surfaceMuted: "#303038",
    },
  },
};

export function DocsTheme({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<"light" | "dark">("light");
  useEffect(() => {
    try {
      if (localStorage.getItem("lucarix-docs-theme") === "dark")
        setMode("dark");
    } catch {
      /* Private browsing can disable storage. */
    }
  }, []);
  return (
    <ThemeProvider
      mode={mode}
      className="docs-theme"
      overrides={overrides}
      onModeChange={(next) => {
        if (next === "system") return;
        setMode(next);
        try {
          localStorage.setItem("lucarix-docs-theme", next);
        } catch {
          /* Session only. */
        }
      }}
    >
      {children}
    </ThemeProvider>
  );
}

export function DocsNavigation() {
  const menu = useRef<HTMLDetailsElement>(null);
  const menuButton = useRef<HTMLElement>(null);
  const { colorScheme, setMode } = useTheme();
  const dark = colorScheme === "dark";
  const path = usePathname();
  function closeMenu() {
    menu.current?.removeAttribute("open");
  }
  const items = links.map(({ href, label }) => (
    <a
      key={href}
      href={href}
      aria-current={path.startsWith(href) ? "page" : undefined}
      onClick={closeMenu}
      tabIndex={0}
    >
      {label}
    </a>
  ));

  return (
    <>
      <nav className="desktop-navigation" aria-label="Documentation">
        {items}
      </nav>
      <div className="site-tools">
        <a
          href="https://github.com/lucarix-labs/ui"
          aria-label="Lucarix UI on GitHub"
          className="github"
        >
          <svg
            aria-hidden="true"
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 .8a11.5 11.5 0 0 0-3.64 22.41c.57.1.78-.25.78-.55v-2.14c-3.19.69-3.86-1.35-3.86-1.35-.52-1.33-1.28-1.68-1.28-1.68-1.05-.7.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.75 2.69 1.24 3.35.95.1-.74.4-1.24.73-1.53-2.54-.29-5.22-1.27-5.22-5.67 0-1.25.45-2.27 1.18-3.07-.12-.29-.51-1.45.12-3.03 0 0 .97-.31 3.17 1.17a10.9 10.9 0 0 1 5.76 0c2.2-1.48 3.16-1.17 3.16-1.17.63 1.58.24 2.74.12 3.03.74.8 1.18 1.82 1.18 3.07 0 4.41-2.69 5.37-5.24 5.66.41.36.78 1.06.78 2.13v3.15c0 .3.2.66.79.55A11.5 11.5 0 0 0 12 .8Z" />
          </svg>
          <span>GitHub</span>
        </a>
        <IconButton
          variant="ghost"
          tone="neutral"
          label={dark ? "Use light mode" : "Use dark mode"}
          icon={dark ? <Sun size={20} /> : <Moon size={20} />}
          onClick={() => setMode(dark ? "light" : "dark")}
        />
        <details
          className="mobile-navigation"
          ref={menu}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) closeMenu();
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && event.currentTarget.open) {
              event.preventDefault();
              closeMenu();
              menuButton.current?.focus();
            }
          }}
        >
          <summary ref={menuButton}>Menu</summary>
          <nav aria-label="Documentation">{items}</nav>
        </details>
      </div>
    </>
  );
}
