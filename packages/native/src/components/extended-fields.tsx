import NativeSlider from "@react-native-community/slider";
import { useImperativeHandle, useRef, useState } from "react";
import type { ComponentRef } from "react";
import { TextInput, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { forwardRef } from "react";
import { useTheme } from "../providers/theme-provider.js";
import { Button, IconButton } from "./button.js";
import { Input } from "./controls.js";
import type { InputProps } from "./controls.js";
import { Alert } from "./feedback.js";
import { Stack } from "./layout.js";
import { useControllable } from "./primitives.js";
import type { NativeComponent } from "./primitives.js";
import { Text } from "./typography.js";

export interface SliderProps {
  label: string;
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  direction?: "ltr" | "rtl";
  onValueChange?: (value: number) => void;
  onSlidingComplete?: (value: number) => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Slider({
  label,
  value,
  defaultValue,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  direction,
  onValueChange,
  onSlidingComplete,
  style,
  testID,
}: SliderProps) {
  const { theme } = useTheme();
  const lower = Number.isFinite(min) ? min : 0;
  const upper = Number.isFinite(max) ? Math.max(lower, max) : lower + 100;
  const [current, setCurrent] = useControllable(
    value,
    defaultValue ?? lower,
    onValueChange,
  );
  const normalized = Number.isFinite(current)
    ? Math.min(upper, Math.max(lower, current))
    : lower;
  const unavailable = disabled || lower === upper;
  return (
    <NativeSlider
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min: lower, max: upper, now: normalized }}
      accessibilityState={{ disabled: unavailable }}
      disabled={unavailable}
      minimumValue={lower}
      maximumValue={upper}
      step={Number.isFinite(step) ? Math.max(0, step) : 1}
      value={normalized}
      onValueChange={setCurrent}
      {...(direction === undefined ? {} : { inverted: direction === "rtl" })}
      {...(onSlidingComplete === undefined ? {} : { onSlidingComplete })}
      {...(testID === undefined ? {} : { testID })}
      minimumTrackTintColor={theme.colors.primary}
      maximumTrackTintColor={theme.colors.borderStrong}
      thumbTintColor={theme.colors.primary}
      style={[{ minHeight: 44, alignSelf: "stretch" }, style]}
    />
  );
}

export interface SearchInputProps extends Omit<
  InputProps,
  "value" | "defaultValue" | "onChangeText" | "clearButtonMode"
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  clearLabel?: string;
}

export const SearchInput: NativeComponent<SearchInputProps, typeof TextInput> =
  forwardRef<ComponentRef<typeof TextInput>, SearchInputProps>(
    function SearchInput(
      {
        value,
        defaultValue = "",
        onValueChange,
        clearLabel = "Clear search",
        editable,
        readOnly,
        style,
        ...props
      },
      ref,
    ) {
      const input = useRef<ComponentRef<typeof TextInput>>(null);
      useImperativeHandle(ref, () => input.current!, []);
      const [current, setCurrent] = useControllable(
        value,
        defaultValue,
        onValueChange,
      );
      return (
        <Stack direction="row" align="center" gap="xs">
          <View style={{ flex: 1, minWidth: 0 }}>
            <Input
              returnKeyType="search"
              {...props}
              ref={input}
              value={current}
              onChangeText={setCurrent}
              {...(editable === undefined ? {} : { editable })}
              {...(readOnly === undefined ? {} : { readOnly })}
              clearButtonMode="never"
              style={style}
            />
          </View>
          {current.length > 0 && editable !== false && !readOnly && (
            <IconButton
              label={clearLabel}
              size="sm"
              variant="ghost"
              tone="neutral"
              icon={<Text size="lg">×</Text>}
              onPress={() => {
                setCurrent("");
                input.current?.focus();
              }}
            />
          )}
        </Stack>
      );
    },
  );

export interface UploadFile {
  uri: string;
  name: string;
  mimeType?: string;
  size?: number;
}

export interface FileUploadProps {
  pickFiles: (options: {
    multiple: boolean;
  }) => Promise<readonly UploadFile[] | null>;
  value?: readonly UploadFile[];
  defaultValue?: readonly UploadFile[];
  onFilesChange?: (files: readonly UploadFile[]) => void;
  onError?: (error: unknown) => void;
  multiple?: boolean;
  disabled?: boolean;
  label?: string;
  clearLabel?: string;
  errorMessage?: string;
  style?: StyleProp<ViewStyle>;
}

const noFiles: readonly UploadFile[] = [];

export function FileUpload({
  pickFiles,
  value,
  defaultValue = noFiles,
  onFilesChange,
  onError,
  multiple = false,
  disabled = false,
  label = "Choose files",
  clearLabel = "Clear files",
  errorMessage = "Could not select files. Try again.",
  style,
}: FileUploadProps) {
  const [files, setFiles] = useControllable(value, defaultValue, onFilesChange);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const choosing = useRef(false);

  async function choose() {
    if (choosing.current || disabled) return;
    choosing.current = true;
    setBusy(true);
    setFailed(false);
    try {
      const selection = await pickFiles({ multiple });
      if (selection) setFiles(multiple ? selection : selection.slice(0, 1));
    } catch (error) {
      setFailed(true);
      onError?.(error);
    } finally {
      choosing.current = false;
      setBusy(false);
    }
  }

  return (
    <Stack gap="sm" style={style}>
      <Stack direction="row" align="center" gap="sm" wrap>
        <Button
          variant="outline"
          disabled={disabled}
          loading={busy}
          onPress={() => {
            void choose();
          }}
        >
          {label}
        </Button>
        {files.length > 0 && (
          <Button
            variant="ghost"
            disabled={disabled || busy}
            onPress={() => {
              setFiles(noFiles);
              setFailed(false);
            }}
          >
            {clearLabel}
          </Button>
        )}
      </Stack>
      {files.map((file, index) => (
        <Text key={`${file.uri}-${index}`} size="sm">
          {file.name}
        </Text>
      ))}
      {failed && (
        <Alert tone="danger" live="polite">
          <Text>{errorMessage}</Text>
        </Alert>
      )}
    </Stack>
  );
}
