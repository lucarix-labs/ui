import type { CSSProperties } from "react";
import * as geometry from "./geometry.js";
import { iconViewBox, mirrorIcon } from "./shared.js";
import type { BaseIconProps } from "./shared.js";

export interface IconProps extends BaseIconProps {
  color?: string;
  className?: string;
  style?: CSSProperties;
  testID?: string;
}

function createIcon({ path, directional }: geometry.Geometry) {
  return function Icon({
    size = 24,
    color = "currentColor",
    strokeWidth = 1.75,
    label,
    direction = "ltr",
    className,
    style,
    testID,
  }: IconProps) {
    const name = label?.trim() || undefined;
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox={iconViewBox}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        focusable="false"
        role={name ? "img" : undefined}
        aria-label={name}
        aria-hidden={name ? undefined : true}
        className={className}
        style={style}
        data-testid={testID}
      >
        <path
          d={path}
          transform={
            directional && direction === "rtl" ? mirrorIcon : undefined
          }
        />
      </svg>
    );
  };
}

export const ArrowLeft = /* @__PURE__ */ createIcon(geometry.arrowLeft);
export const ArrowRight = /* @__PURE__ */ createIcon(geometry.arrowRight);
export const Bell = /* @__PURE__ */ createIcon(geometry.bell);
export const Check = /* @__PURE__ */ createIcon(geometry.check);
export const ChevronDown = /* @__PURE__ */ createIcon(geometry.chevronDown);
export const ChevronRight = /* @__PURE__ */ createIcon(geometry.chevronRight);
export const CircleAlert = /* @__PURE__ */ createIcon(geometry.circleAlert);
export const Close = /* @__PURE__ */ createIcon(geometry.close);
export const Download = /* @__PURE__ */ createIcon(geometry.download);
export const Globe = /* @__PURE__ */ createIcon(geometry.globe);
export const Info = /* @__PURE__ */ createIcon(geometry.info);
export const Mail = /* @__PURE__ */ createIcon(geometry.mail);
export const Moon = /* @__PURE__ */ createIcon(geometry.moon);
export const Plus = /* @__PURE__ */ createIcon(geometry.plus);
export const RotateCcw = /* @__PURE__ */ createIcon(geometry.rotateCcw);
export const Settings = /* @__PURE__ */ createIcon(geometry.settings);
export const Sun = /* @__PURE__ */ createIcon(geometry.sun);
