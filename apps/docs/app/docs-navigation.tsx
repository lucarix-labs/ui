"use client";

import Link from "next/link";
import { useRef } from "react";

const links = [
  { href: "/#start", label: "Get started" },
  { href: "/#components", label: "Components" },
  { href: "/playground/", label: "Playground" },
  { href: "/examples/", label: "Examples" },
];

export function DocsNavigation() {
  const menu = useRef<HTMLDetailsElement>(null);
  const menuButton = useRef<HTMLElement>(null);

  function closeMenu() {
    menu.current?.removeAttribute("open");
  }

  return (
    <>
      <nav className="desktop-navigation" aria-label="Documentation">
        {links.map(({ href, label }) => (
          <Link key={href} href={href}>
            {label}
          </Link>
        ))}
      </nav>
      <details
        className="mobile-navigation"
        ref={menu}
        onKeyDown={(event) => {
          if (event.key === "Escape" && event.currentTarget.open) {
            event.preventDefault();
            closeMenu();
            menuButton.current?.focus();
          }
        }}
      >
        <summary ref={menuButton}>Menu</summary>
        <nav aria-label="Documentation">
          {/* Explicit focusability keeps these links in WebKit's tab sequence. */}
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={closeMenu}
              prefetch={false}
              tabIndex={0}
            >
              {label}
            </Link>
          ))}
        </nav>
      </details>
    </>
  );
}
