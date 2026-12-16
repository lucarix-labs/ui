import {
  useEffect,
  useState,
  forwardRef,
  type ForwardRefExoticComponent,
  type RefAttributes,
  type ComponentRef,
} from "react";
import { Animated, Easing, type ViewProps, type View } from "react-native";
import { useReducedMotion } from "@lucarix/hooks/native";
import { transition, type MotionOptions } from "./shared.js";

export type { MotionOptions };
export type MotionProps = MotionOptions & ViewProps;

export const Motion: ForwardRefExoticComponent<
  MotionProps & RefAttributes<ComponentRef<typeof View>>
> = /* @__PURE__ */ forwardRef<ComponentRef<typeof View>, MotionProps>(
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
    const [progress] = useState(() => new Animated.Value(visible ? 1 : 0));
    const { curve, duration: ms } = timing;
    useEffect(() => {
      const toValue = visible ? 1 : 0;
      if (!ms) {
        progress.setValue(toValue);
        return;
      }
      const animation = Animated.timing(progress, {
        toValue,
        duration: ms,
        easing: Easing.bezier(curve[0], curve[1], curve[2], curve[3]),
        useNativeDriver: true,
      });
      animation.start();
      return () => animation.stop();
    }, [progress, visible, ms, curve]);
    return (
      <Animated.View
        {...props}
        ref={ref}
        pointerEvents={visible ? (props.pointerEvents ?? "auto") : "none"}
        accessibilityElementsHidden={
          !visible || !!props.accessibilityElementsHidden
        }
        importantForAccessibility={
          visible
            ? (props.importantForAccessibility ?? "auto")
            : "no-hide-descendants"
        }
        style={[
          style,
          {
            opacity: progress,
            transform: [
              {
                translateY: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [timing.offset, 0],
                }),
              },
              {
                scale: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [timing.scale, 1],
                }),
              },
            ],
          },
        ]}
      />
    );
  },
);
