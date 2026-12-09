export interface BaseIconProps {
  /** Width and height in CSS pixels or React Native layout units. */
  size?: number;
  /** Stroke width within the 24-unit view box. */
  strokeWidth?: number;
  /** Accessible name for a meaningful standalone icon. Omit for decoration. */
  label?: string;
  /** Mirrors directional glyphs when set to RTL. */
  direction?: "ltr" | "rtl";
}

export const iconViewBox = "0 0 24 24";
export const mirrorIcon = "translate(24 0) scale(-1 1)";
