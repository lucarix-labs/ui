"use client";

import { useState, useEffect } from "react";
import { Button, Label, SearchInput, Select } from "@lucarix/ui";
import { ChevronRight } from "@lucarix/icons";
import { components, platformFor, slugify } from "./catalog";
import styles from "./catalog.module.css";

const groups = [...new Set(components.map(([, group]) => group))].sort();
const tags = { web: "Web", native: "React Native", both: "Web + Native" };
const normalize = (v: string) => v.toLowerCase().replace(/[\s_-]+/g, "");

export function CatalogSearch() {
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState("all");
  const [group, setGroup] = useState("");
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const selected = params.get("platform");
    if (selected === "web" || selected === "native") setPlatform(selected);
  }, []);
  const needle = normalize(query);
  const results = components.filter(([name, category, summary]) => {
    const support = platformFor(name);
    return (
      (!group || category === group) &&
      (platform === "all" || support === "both" || support === platform) &&
      [name, category, summary].some((text) => normalize(text).includes(needle))
    );
  });
  function changePlatform(value: string) {
    setPlatform(value);
    const url = new URL(location.href);
    if (value === "all") url.searchParams.delete("platform");
    else url.searchParams.set("platform", value);
    history.replaceState(history.state, "", url);
  }
  return (
    <>
      <div className={styles.filters}>
        <div>
          <Label htmlFor="component-query">Search components</Label>
          <SearchInput
            id="component-query"
            placeholder="Search by name or use"
            value={query}
            onValueChange={setQuery}
          />
        </div>
        <div>
          <Label htmlFor="platform">Platform</Label>
          <Select
            id="platform"
            value={platform}
            onChange={(e) => changePlatform(e.target.value)}
          >
            <option value="all">All platforms</option>
            <option value="web">Web</option>
            <option value="native">React Native</option>
          </Select>
        </div>
        <div>
          <Label htmlFor="category">Category</Label>
          <Select
            id="category"
            value={group}
            onChange={(e) => setGroup(e.target.value)}
          >
            <option value="">All categories</option>
            {groups.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </Select>
        </div>
      </div>
      <div className={styles.count}>
        <span role="status">
          {results.length} {results.length === 1 ? "result" : "results"}
        </span>
        {(needle || group || platform !== "all") && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setQuery("");
              setGroup("");
              changePlatform("all");
              document.getElementById("component-query")?.focus();
            }}
          >
            Reset filters
          </Button>
        )}
      </div>
      {results.length === 0 && (
        <p>Try a different name or clear the platform and category filters.</p>
      )}
      <ul className={styles.catalog}>
        {results.map(([name, category, summary]) => (
          <li key={name}>
            <a href={"/components/" + slugify(name) + "/"}>
              <strong>{name}</strong>
              <span>{category}</span>
              <span>{tags[platformFor(name)]}</span>
              <ChevronRight size={17} />
              <small>{summary}</small>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
