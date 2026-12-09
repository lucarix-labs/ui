import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

export function useReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    let acceptInitialValue = true;
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      (enabled) => {
        acceptInitialValue = false;
        setReducedMotion(enabled);
      },
    );

    void AccessibilityInfo.isReduceMotionEnabled().then(
      (enabled) => {
        if (acceptInitialValue) setReducedMotion(enabled);
      },
      () => {},
    );

    return () => {
      acceptInitialValue = false;
      subscription.remove();
    };
  }, []);

  return reducedMotion;
}
