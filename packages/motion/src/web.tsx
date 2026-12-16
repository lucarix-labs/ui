import {
  useRef,
  useImperativeHandle,
  useEffect,
  forwardRef,
  type HTMLAttributes,
} from "react";
import { useReducedMotion } from "@lucarix/hooks/web";
import { transition, type MotionOptions } from "./shared.js";

export type { MotionOptions };
export type MotionProps = MotionOptions & HTMLAttributes<HTMLDivElement>;

export const Motion = /* @__PURE__ */ forwardRef<HTMLDivElement, MotionProps>(
  function Motion(
    {
      visible,
      preset = "fade",
      duration,
      distance = 16,
      reducedMotion = false,
      style,
      ...props
    },
    ref,
  ) {
    const timing = transition(
      { visible, preset, duration, distance, reducedMotion },
      useReducedMotion(),
    );
    const node = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => node.current!, []);
    // Visibility stays visible during the fade. Remove descendants from the tab order immediately.
    useEffect(() => {
      node.current?.toggleAttribute("inert", !visible || !!props.inert);
    }, [visible, props.inert]);
    const time = timing.duration + "ms";
    const tween = time + " cubic-bezier(" + timing.curve.join(",") + ")";
    return (
      <div
        {...props}
        ref={node}
        aria-hidden={visible ? props["aria-hidden"] : true}
        style={{
          ...style,
          opacity: visible ? 1 : 0,
          transform:
            visible || preset === "fade"
              ? "none"
              : "translateY(" +
                timing.offset +
                "px) scale(" +
                timing.scale +
                ")",
          visibility: visible ? "visible" : "hidden",
          pointerEvents: visible ? style?.pointerEvents : "none",
          transition:
            "opacity " +
            tween +
            ", transform " +
            tween +
            ", visibility 0ms " +
            (visible ? "0ms" : time),
        }}
      />
    );
  },
);
