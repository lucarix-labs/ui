"use client";

import Link from "next/link";
import { useState } from "react";
import { components, slugify } from "./catalog";

export function CatalogSearch() {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const results = components.filter(([name, group, summary]) =>
    `${name} ${group} ${summary}`.toLowerCase().includes(needle),
  );
  return (
    <div>
      <label className="catalog-label" htmlFor="component-query">
        Search components
      </label>
      <input
        className="catalog-input"
        id="component-query"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.currentTarget.value)}
      />
      {needle && <p role="status">{results.length} matching components</p>}
      <ul className="catalog">
        {results.map(([name, group, summary]) => (
          <li key={name}>
            <Link href={`/components/${slugify(name)}/`}>
              <strong>{name}</strong>
              <span>{group}</span>
            </Link>
            <p>{summary}</p>
          </li>
        ))}
      </ul>
      {results.length === 0 && (
        <p>Try a different component name or category.</p>
      )}
    </div>
  );
}
