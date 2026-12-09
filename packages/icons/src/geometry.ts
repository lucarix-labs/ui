type Geometry = { readonly path: string; readonly directional?: true };

export const arrowLeft = {
  path: "M19 12H5m0 0 6-6m-6 6 6 6",
  directional: true,
} satisfies Geometry;
export const arrowRight = {
  path: "M5 12h14m0 0-6-6m6 6-6 6",
  directional: true,
} satisfies Geometry;
export const bell = {
  path: "M9 20c.75 1 1.75 1.5 3 1.5s2.25-.5 3-1.5M5 16c1.1-1.4 1.5-3 1.5-5.75a5.5 5.5 0 0 1 11 0c0 2.75.4 4.35 1.5 5.75l.75 1H4.25Z",
} satisfies Geometry;
export const check = { path: "m4.75 12.25 4.5 4.5 10-10" } satisfies Geometry;
export const chevronDown = { path: "m6 9 6 6 6-6" } satisfies Geometry;
export const chevronRight = {
  path: "m9 6 6 6-6 6",
  directional: true,
} satisfies Geometry;
export const circleAlert = {
  path: "M12 7.5v5.75m0 3.25h.01M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Z",
} satisfies Geometry;
export const close = { path: "m6 6 12 12M18 6 6 18" } satisfies Geometry;
export const download = {
  path: "M12 3.5v11m-4-4 4 4 4-4M4.5 15.5v4a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-4",
} satisfies Geometry;
export const globe = {
  path: "M3.5 12h17M12 3.5c2.5 2.5 3.75 5.33 3.75 8.5S14.5 18 12 20.5c-2.5-2.5-3.75-5.33-3.75-8.5S9.5 6 12 3.5Zm8.5 8.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0Z",
} satisfies Geometry;
export const info = {
  path: "M12 11.5v5m0-9h.01M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Z",
} satisfies Geometry;
export const mail = {
  path: "M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 17V7A1.5 1.5 0 0 1 5 5.5Zm-1 2 7 5a1.75 1.75 0 0 0 2 0l7-5",
} satisfies Geometry;
export const moon = {
  path: "M20.5 15.1A8.8 8.8 0 1 1 9.1 3.5a7.3 7.3 0 0 0 11.4 11.6Z",
} satisfies Geometry;
export const plus = { path: "M5 12h14m-7-7v14" } satisfies Geometry;
export const rotateCcw = {
  path: "M4 11a8 8 0 1 1 2.1 6.4M4 5v6h6",
} satisfies Geometry;
export const settings = {
  path: "M4 6h4m5 0h7M4 12h9m5 0h2M4 18h3m5 0h8M8 6a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0Zm5 6a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0Zm-6 6a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0Z",
} satisfies Geometry;
export const sun = {
  path: "M12 2.75v2.5m0 13.5v2.5m-9.25-9.25h2.5m13.5 0h2.5M5.45 5.45l1.8 1.8m9.5 9.5 1.8 1.8m0-13.1-1.8 1.8m-9.5 9.5-1.8 1.8M16.25 12a4.25 4.25 0 1 1-8.5 0 4.25 4.25 0 1 1 8.5 0Z",
} satisfies Geometry;

export type { Geometry };
