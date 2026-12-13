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
export const search = {
  path: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Zm-2 5.5 5 5",
} satisfies Geometry;
export const calendar = {
  path: "M4 5h16a1 1 0 0 1 1 1v14H3V6a1 1 0 0 1 1-1Zm4-3v6m8-6v6M3 10h18M8 15h2m4 0h2",
} satisfies Geometry;
export const heart = {
  path: "M12 21 3.8 12.5C-1 7.2 6.3.2 11 5.2l1 1.2 1-1.2C17.7.2 25 7.2 20.2 12.5Z",
} satisfies Geometry;
export const star = {
  path: "m12 2.5 3 6 6.5 1-4.7 4.7 1.1 6.6-5.9-3-5.9 3 1.1-6.6-4.7-4.7L9 8.5Z",
} satisfies Geometry;
export const phone = {
  path: "M4 3h4l2 5-2.4 2.3a15 15 0 0 0 6.1 6.1L16 14l5 2v4c0 1-1 1.5-2 1.4C10.4 20.4 3.6 13.6 2.6 5 2.5 4 3 3 4 3Z",
} satisfies Geometry;
export const key = {
  path: "M10 14a6 6 0 1 1 4-4L3 21v-5l3-3v-2h2Zm6-6h.5",
} satisfies Geometry;
export const lock = {
  path: "M4 10h16v11H4zM7 10V7a5 5 0 1 1 10 0v3m-5 5v2",
} satisfies Geometry;
export const shieldCheck = {
  path: "M12 2 3.5 5v5q0 7.5 8.5 12 8.5-4.5 8.5-12V5ZM8 12l2.6 2.6L16 9.2",
} satisfies Geometry;
export const eye = {
  path: "M2 12Q12-3 22 12 12 27 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
} satisfies Geometry;
export const eyeOff = {
  path: "m3 3 18 18M5.7 7.7 2 12q6 9 14 6m-6-13q7-1 12 7l-2.5 3.2M9 10a3 3 0 0 0 4.3 4.3",
} satisfies Geometry;
export const user = {
  path: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21q0-7 8-7t8 7",
} satisfies Geometry;
export const users = {
  path: "M13 7.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 20q0-6 7-6t7 6M16 4a3.6 3.6 0 0 1 0 7m2 3.5q4 1 4 5.5",
} satisfies Geometry;
export const wallet = {
  path: "M20 7H5a2 2 0 1 1 0-4h12v4M3 5v13a2 2 0 0 0 2 2h15V7m1 4h-5a2.5 2.5 0 0 0 0 5h5z",
} satisfies Geometry;
export const briefcase = {
  path: "M3 7h18v13H3ZM8 7V4h8v3M3 11l9 3 9-3m-9 2v3",
} satisfies Geometry;
export const sparkles = {
  path: "M10 4q1.5 8 8 9-6.5 1-8 9-1.5-8-8-9 6.5-1 8-9ZM19 2v6m-3-3h6m-2 12v4m-2-2h4",
} satisfies Geometry;
export const grid = {
  path: "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
} satisfies Geometry;
export const layers = {
  path: "m12 2 10 5-10 5L2 7zm-10 10 10 5 10-5M2 17l10 5 10-5",
} satisfies Geometry;
export const code = {
  path: "M7 7 2 12l5 5m10-10 5 5-5 5M14 3l-4 18",
} satisfies Geometry;
export const copy = { path: "M9 8h12v13H9zM5 16H3V3h12v2" } satisfies Geometry;
export const palette = {
  path: "M12 3a9 9 0 1 0 0 18c6 0-1-6 4-6h2c6 0 3.5-12-6-12ZM7 12h.4M10 8h.4M15 8h.4M17 11h.4",
} satisfies Geometry;
export const sliders = {
  path: "M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm8 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
} satisfies Geometry;
export const monitor = {
  path: "M3 4h18v13H3ZM12 17v4m-4 0h8",
} satisfies Geometry;
export const smartphone = {
  path: "M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2ZM11 18h2",
} satisfies Geometry;
export const home = {
  path: "M2 11 12 2l10 9m-18-1v11h6v-7h4v7h6V10",
} satisfies Geometry;
export const clock = {
  path: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 2",
} satisfies Geometry;
export const folder = { path: "M3 5h7l2 3h9v12H3z" } satisfies Geometry;
export const fileText = {
  path: "M5 2h9l5 5v15H5Zm9 0v6h5M9 12h6m-6 4h5",
} satisfies Geometry;
export const menu = { path: "M3 6h18M3 12h18M3 18h18" } satisfies Geometry;
export const camera = {
  path: "M3 7h4l2-3h6l2 3h4v13H3Zm13 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z",
} satisfies Geometry;
export const pencil = {
  path: "m4 16 13-13 4 4L8 20l-5 1ZM14 6l4 4",
} satisfies Geometry;
export const bookmark = { path: "M6 3h12v18l-6-4-6 4Z" } satisfies Geometry;
export const trash = {
  path: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7",
} satisfies Geometry;
export const mapPin = {
  path: "M12 22Q4 14 4 10a8 8 0 1 1 16 0q0 4-8 12Zm3-12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
} satisfies Geometry;
export const message = {
  path: "M3 4h18v13H9l-6 4ZM8 9h8m-8 4h4",
} satisfies Geometry;
export const send = {
  path: "M2 9 22 2l-7 20-4-9Zm9 4L22 2",
  directional: true,
} satisfies Geometry;
export const filter = { path: "M2 4h20l-8 9v6l-4 2v-8Z" } satisfies Geometry;
export const chart = {
  path: "M4 3v18h17M9 16v-5m5 5V5m5 11V9",
} satisfies Geometry;
export const creditCard = {
  path: "M3 5h18v14H3ZM3 10h18M7 15h4",
} satisfies Geometry;
export const bolt = { path: "M14 2 4 14h7l-1 8 10-12h-7Z" } satisfies Geometry;
export const upload = {
  path: "M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5",
} satisfies Geometry;
export const link = {
  path: "m10 14 4-4m-6.5 1-3 3a4 4 0 1 0 5.5 5.5l3-3M11 7.5l3-3A4 4 0 1 1 19.5 10l-3 3",
} satisfies Geometry;
export const terminal = { path: "m4 5 7 7-7 7m9-1h7" } satisfies Geometry;
export const play = { path: "M6 3v18l15-9Z" } satisfies Geometry;
export const checkCircle = {
  path: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM8 12l3 3 5-6",
} satisfies Geometry;
export const minus = { path: "M4 12h16" } satisfies Geometry;
export const chevronUp = { path: "m6 15 6-6 6 6" } satisfies Geometry;
export const chevronLeft = {
  path: "m15 6-6 6 6 6",
  directional: true,
} satisfies Geometry;
