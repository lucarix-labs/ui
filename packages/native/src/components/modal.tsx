import { useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ComponentRef, ReactNode, RefObject } from "react";
import {
  AccessibilityInfo,
  I18nManager,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { useTheme } from "../providers/theme-provider.js";
import { ModalInsets } from "../providers/modal-insets.js";
import { Heading } from "./typography.js";

type FocusTarget = ComponentRef<typeof View> | ComponentRef<typeof Heading>;

export interface ModalAnchor {
  x: number;
  y: number;
  width: number;
  height: number;
}
export type ModalPlacement = "center" | "start" | "end" | "bottom" | "anchor";

interface ModalSurfaceProps {
  open: boolean;
  label: string;
  onClose: () => void;
  returnFocus: RefObject<FocusTarget | null>;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  dismissOnBackdropPress?: boolean;
  testID?: string | undefined;
  placement?: ModalPlacement;
  anchor?: ModalAnchor | undefined;
  direction?: "ltr" | "rtl" | undefined;
}

const styles = StyleSheet.create({
  window: { flex: 1, justifyContent: "center", alignItems: "center" },
  panel: { width: "100%", maxWidth: 520, maxHeight: "90%", flexShrink: 1 },
  insetHeading: { marginBottom: 4 },
  placedWindow: { padding: 0 },
  drawer: {
    height: "100%",
    width: "88%",
    maxWidth: 420,
    maxHeight: "100%",
    borderRadius: 0,
  },
  bottom: {
    maxWidth: 640,
    maxHeight: "85%",
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
});

export function ModalSurface({
  open,
  label,
  onClose,
  returnFocus,
  children,
  style,
  dismissOnBackdropPress = true,
  testID,
  placement = "center",
  anchor,
  direction = I18nManager.isRTL ? "rtl" : "ltr",
}: ModalSurfaceProps) {
  const { theme, reducedMotion } = useTheme();
  const insets = useContext(ModalInsets);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const heading = useRef<ComponentRef<typeof Heading> | null>(null);
  const previousOpen = useRef(false);
  const restoreFocus = useCallback(() => {
    if (returnFocus.current)
      AccessibilityInfo.sendAccessibilityEvent(returnFocus.current, "focus");
  }, [returnFocus]);

  useEffect(() => {
    const needsRestore = previousOpen.current && !open && Platform.OS !== "ios";
    previousOpen.current = open;
    if (needsRestore) {
      const frame = requestAnimationFrame(restoreFocus);
      return () => cancelAnimationFrame(frame);
    }
  }, [open, restoreFocus]);

  const drawer = placement === "start" || placement === "end";
  const edgePanel = (drawer || placement === "bottom") && insets !== null;
  const edgePadding = (inset: number) =>
    theme.spacing.xl + (Number.isFinite(inset) ? Math.max(0, inset) : 0);
  const positioned: ViewStyle = drawer
    ? { alignSelf: placement === "start" ? "flex-start" : "flex-end" }
    : placement === "bottom"
      ? { alignSelf: "center" }
      : {};

  if (
    placement === "anchor" &&
    anchor &&
    viewport.width > 0 &&
    viewport.height > 0
  ) {
    const inset = theme.spacing.sm;
    const width = Math.min(320, viewport.width - 2 * inset);
    const start =
      direction === "rtl" ? viewport.width - anchor.x - anchor.width : anchor.x;
    const below = viewport.height - (anchor.y + anchor.height + 2 * inset);
    const above = anchor.y - 2 * inset;
    const opensBelow = below >= Math.min(240, above);
    Object.assign(positioned, {
      position: "absolute",
      width,
      start: Math.max(inset, Math.min(start, viewport.width - width - inset)),
      maxHeight: Math.max(80, opensBelow ? below : above),
      ...(opensBelow
        ? { top: Math.max(inset, anchor.y + anchor.height + inset) }
        : { bottom: Math.max(inset, viewport.height - anchor.y + inset) }),
    } satisfies ViewStyle);
  }

  return (
    <Modal
      transparent
      visible={open}
      statusBarTranslucent={edgePanel}
      navigationBarTranslucent={edgePanel}
      animationType={reducedMotion ? "none" : "fade"}
      onRequestClose={onClose}
      onDismiss={restoreFocus}
      onShow={() => {
        if (heading.current)
          AccessibilityInfo.sendAccessibilityEvent(heading.current, "focus");
      }}
    >
      <View
        onLayout={
          placement === "anchor"
            ? (event) => {
                const { width, height } = event.nativeEvent.layout;
                setViewport((previous) =>
                  previous.width === width && previous.height === height
                    ? previous
                    : { width, height },
                );
              }
            : undefined
        }
        style={[
          styles.window,
          { padding: theme.spacing.lg, direction },
          (drawer || placement === "bottom") && styles.placedWindow,
          placement === "bottom" && { justifyContent: "flex-end" },
        ]}
      >
        <Pressable
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          disabled={!dismissOnBackdropPress}
          onPress={onClose}
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: "rgba(7, 13, 23, 0.58)" },
          ]}
        />
        <View
          role="dialog"
          accessibilityViewIsModal
          testID={testID}
          style={[
            styles.panel,
            {
              gap: theme.spacing.md,
              padding: theme.spacing.xl,
              borderRadius: theme.radii.lg,
              backgroundColor: theme.colors.surface,
            },
            drawer && styles.drawer,
            placement === "bottom" && styles.bottom,
            edgePanel && {
              paddingBottom: edgePadding(insets.bottom),
              paddingTop: edgePadding(drawer ? insets.top : 0),
              paddingStart: edgePadding(
                direction === "rtl" ? insets.right : insets.left,
              ),
              paddingEnd: edgePadding(
                direction === "rtl" ? insets.left : insets.right,
              ),
            },
            positioned,
            style,
          ]}
        >
          <Heading
            ref={heading}
            size="xl"
            accessible
            style={styles.insetHeading}
          >
            {label}
          </Heading>
          {children}
        </View>
      </View>
    </Modal>
  );
}
