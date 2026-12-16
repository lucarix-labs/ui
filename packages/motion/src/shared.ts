import { motion } from "@lucarix/tokens";

export interface MotionOptions {
  visible: boolean;
  preset?: "fade" | "slide" | "scale";
  duration?: number | undefined;
  distance?: number;
  reducedMotion?: boolean;
}

export function transition(
  {
    visible,
    preset = "fade",
    duration = motion.duration.normal,
    distance = 16,
    reducedMotion,
  }: MotionOptions,
  systemReduced: boolean,
) {
  return {
    duration:
      systemReduced || reducedMotion || !Number.isFinite(duration)
        ? 0
        : Math.max(0, duration),
    curve: visible ? motion.easing.enter : motion.easing.exit,
    offset: preset === "slide" && Number.isFinite(distance) ? distance : 0,
    scale: preset === "scale" ? 0.94 : 1,
  };
}
