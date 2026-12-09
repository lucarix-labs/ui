import { useId, useRef } from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import { clamp, useControlledValue } from "./advanced-state.js";
import styles from "../styles/advanced.module.css";

type Orientation = "horizontal" | "vertical";
interface ResizeHandleProps {
  label: string;
  controls: string;
  orientation: Orientation;
  min: number;
  max: number;
  value: number;
  step: number;
  onChange: (value: number) => void;
  container: RefObject<HTMLDivElement | null>;
  unit: "%" | "px";
}

function ResizeHandle({
  label,
  controls,
  orientation,
  min,
  max,
  value,
  step,
  onChange,
  container,
  unit,
}: ResizeHandleProps) {
  const drag = useRef<{
    id: number;
    start: number;
    value: number;
    scale: number;
  } | null>(null);
  const horizontal = orientation === "horizontal";
  const update = (next: number) => onChange(clamp(Math.round(next), min, max));
  const direction = (element: HTMLElement) =>
    horizontal && getComputedStyle(element).direction === "rtl" ? -1 : 1;

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-controls={controls}
      aria-orientation={horizontal ? "vertical" : "horizontal"}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${value}${unit}`}
      className={styles.resizeHandle}
      onKeyDown={(event) => {
        const sign = direction(event.currentTarget);
        const towardStart = horizontal ? "ArrowLeft" : "ArrowUp";
        const towardEnd = horizontal ? "ArrowRight" : "ArrowDown";
        switch (event.key) {
          case towardStart:
            update(value - sign * step);
            break;
          case towardEnd:
            update(value + sign * step);
            break;
          case "Home":
            update(min);
            break;
          case "End":
            update(max);
            break;
          default:
            return;
        }
        event.preventDefault();
      }}
      onPointerDown={(event) => {
        if (event.button !== 0 || drag.current || !container.current) return;
        const rect = container.current.getBoundingClientRect();
        const extent = horizontal ? rect.width : rect.height;
        if (unit === "%" && extent <= 0) return;
        drag.current = {
          id: event.pointerId,
          start: horizontal ? event.clientX : event.clientY,
          value,
          scale:
            direction(event.currentTarget) * (unit === "%" ? 100 / extent : 1),
        };
        event.currentTarget.setPointerCapture?.(event.pointerId);
        event.currentTarget.focus();
      }}
      onPointerMove={(event) => {
        if (drag.current?.id !== event.pointerId) return;
        const coordinate = horizontal ? event.clientX : event.clientY;
        update(
          drag.current.value +
            (coordinate - drag.current.start) * drag.current.scale,
        );
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onLostPointerCapture={() => {
        drag.current = null;
      }}
    />
  );
}

export interface SplitPaneProps {
  label: string;
  primary: ReactNode;
  secondary: ReactNode;
  orientation?: Orientation;
  position?: number;
  defaultPosition?: number;
  min?: number;
  max?: number;
  onPositionChange?: (position: number) => void;
  className?: string;
}

export function SplitPane({
  label,
  primary,
  secondary,
  orientation = "horizontal",
  position,
  defaultPosition = 45,
  min = 15,
  max = 85,
  onPositionChange,
  className,
}: SplitPaneProps) {
  const [value, setValue] = useControlledValue(
    position,
    defaultPosition,
    onPositionChange,
  );
  const container = useRef<HTMLDivElement>(null);
  const id = useId();
  const low = clamp(min, 0, 100);
  const high = clamp(max, low, 100);
  const size = clamp(value, low, high);
  return (
    <div
      ref={container}
      className={className ? `${styles.split} ${className}` : styles.split}
      data-orientation={orientation}
      style={
        {
          "--pane-start": `${size}fr`,
          "--pane-end": `${100 - size}fr`,
        } as CSSProperties
      }
    >
      <div className={styles.pane} id={id}>
        {primary}
      </div>
      <ResizeHandle
        label={label}
        controls={id}
        orientation={orientation}
        min={low}
        max={high}
        value={size}
        step={5}
        onChange={setValue}
        container={container}
        unit="%"
      />
      <div className={styles.pane}>{secondary}</div>
    </div>
  );
}

export interface ResizablePanelProps {
  label: string;
  children: ReactNode;
  orientation?: Orientation;
  size?: number;
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
  onSizeChange?: (size: number) => void;
  className?: string;
}

export function ResizablePanel({
  label,
  children,
  orientation = "horizontal",
  size,
  defaultSize = 240,
  minSize = 120,
  maxSize = 600,
  onSizeChange,
  className,
}: ResizablePanelProps) {
  const [value, setValue] = useControlledValue(size, defaultSize, onSizeChange);
  const container = useRef<HTMLDivElement>(null);
  const id = useId();
  const low = clamp(minSize, 0, Number.MAX_SAFE_INTEGER);
  const high = clamp(maxSize, low, Number.MAX_SAFE_INTEGER);
  const current = clamp(value, low, high);
  return (
    <div
      ref={container}
      className={
        className ? `${styles.resizable} ${className}` : styles.resizable
      }
      data-orientation={orientation}
      style={
        orientation === "horizontal"
          ? { inlineSize: current }
          : { blockSize: current }
      }
    >
      <div className={styles.pane} id={id}>
        {children}
      </div>
      <ResizeHandle
        label={label}
        controls={id}
        orientation={orientation}
        min={low}
        max={high}
        value={current}
        step={10}
        onChange={setValue}
        container={container}
        unit="px"
      />
    </div>
  );
}
