import type { MetadataRoute } from "next";
import { components, slugify } from "./catalog";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://ui.lucarix.com";
  return [
    "/",
    "/playground/",
    "/examples/",
    "/components/",
    ...components.map(([name]) => `/components/${slugify(name)}/`),
  ].map((path) => ({ url: base + path }));
}
