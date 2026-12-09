import type { ColorValue, StyleProp, ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import * as geometry from "./geometry.js";
import { iconViewBox, mirrorIcon } from "./shared.js";
import type { BaseIconProps } from "./shared.js";

export interface IconProps extends BaseIconProps {
  color?: ColorValue;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

function createIcon({ path, directional }: geometry.Geometry) {
  return function Icon({
    size = 24,
    color = "#000000",
    strokeWidth = 1.75,
    label,
    direction = "ltr",
    style,
    testID,
  }: IconProps) {
    const name = label?.trim();
    return (
      <Svg
        width={size}
        height={size}
        viewBox={iconViewBox}
        accessible={Boolean(name)}
        {...(name
          ? { accessibilityRole: "image", accessibilityLabel: name }
          : {})}
        accessibilityElementsHidden={!name}
        importantForAccessibility={name ? "yes" : "no-hide-descendants"}
        {...(style !== undefined ? { style } : {})}
        {...(testID !== undefined ? { testID } : {})}
      >
        <Path
          d={path}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          transform={
            directional && direction === "rtl" ? mirrorIcon : undefined
          }
        />
      </Svg>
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
