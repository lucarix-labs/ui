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
export const Search = /* @__PURE__ */ createIcon(geometry.search);
export const Calendar = /* @__PURE__ */ createIcon(geometry.calendar);
export const Heart = /* @__PURE__ */ createIcon(geometry.heart);
export const Star = /* @__PURE__ */ createIcon(geometry.star);
export const Phone = /* @__PURE__ */ createIcon(geometry.phone);
export const Key = /* @__PURE__ */ createIcon(geometry.key);
export const Lock = /* @__PURE__ */ createIcon(geometry.lock);
export const ShieldCheck = /* @__PURE__ */ createIcon(geometry.shieldCheck);
export const Eye = /* @__PURE__ */ createIcon(geometry.eye);
export const EyeOff = /* @__PURE__ */ createIcon(geometry.eyeOff);
export const User = /* @__PURE__ */ createIcon(geometry.user);
export const Users = /* @__PURE__ */ createIcon(geometry.users);
export const Wallet = /* @__PURE__ */ createIcon(geometry.wallet);
export const Briefcase = /* @__PURE__ */ createIcon(geometry.briefcase);
export const Sparkles = /* @__PURE__ */ createIcon(geometry.sparkles);
export const Grid = /* @__PURE__ */ createIcon(geometry.grid);
export const Layers = /* @__PURE__ */ createIcon(geometry.layers);
export const Code = /* @__PURE__ */ createIcon(geometry.code);
export const Copy = /* @__PURE__ */ createIcon(geometry.copy);
export const Palette = /* @__PURE__ */ createIcon(geometry.palette);
export const Sliders = /* @__PURE__ */ createIcon(geometry.sliders);
export const Monitor = /* @__PURE__ */ createIcon(geometry.monitor);
export const Smartphone = /* @__PURE__ */ createIcon(geometry.smartphone);
export const Home = /* @__PURE__ */ createIcon(geometry.home);
export const Clock = /* @__PURE__ */ createIcon(geometry.clock);
export const Folder = /* @__PURE__ */ createIcon(geometry.folder);
export const FileText = /* @__PURE__ */ createIcon(geometry.fileText);
export const Menu = /* @__PURE__ */ createIcon(geometry.menu);
export const Camera = /* @__PURE__ */ createIcon(geometry.camera);
export const Pencil = /* @__PURE__ */ createIcon(geometry.pencil);
export const Bookmark = /* @__PURE__ */ createIcon(geometry.bookmark);
export const Trash = /* @__PURE__ */ createIcon(geometry.trash);
export const MapPin = /* @__PURE__ */ createIcon(geometry.mapPin);
export const Message = /* @__PURE__ */ createIcon(geometry.message);
export const Send = /* @__PURE__ */ createIcon(geometry.send);
export const Filter = /* @__PURE__ */ createIcon(geometry.filter);
export const Chart = /* @__PURE__ */ createIcon(geometry.chart);
export const CreditCard = /* @__PURE__ */ createIcon(geometry.creditCard);
export const Bolt = /* @__PURE__ */ createIcon(geometry.bolt);
export const Upload = /* @__PURE__ */ createIcon(geometry.upload);
export const Link = /* @__PURE__ */ createIcon(geometry.link);
export const Terminal = /* @__PURE__ */ createIcon(geometry.terminal);
export const Play = /* @__PURE__ */ createIcon(geometry.play);
export const CheckCircle = /* @__PURE__ */ createIcon(geometry.checkCircle);
export const Minus = /* @__PURE__ */ createIcon(geometry.minus);
export const ChevronUp = /* @__PURE__ */ createIcon(geometry.chevronUp);
export const ChevronLeft = /* @__PURE__ */ createIcon(geometry.chevronLeft);
