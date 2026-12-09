import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactElement } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./dialog.js";
import { Button } from "./button.js";
import { Input } from "./fields.js";
import { useControlledValue } from "./advanced-state.js";
import styles from "../styles/advanced.module.css";

export interface PaletteCommand {
  id: string;
  label: string;
  description?: string;
  keywords?: readonly string[];
  disabled?: boolean;
}

export interface CommandPaletteProps {
  commands: readonly PaletteCommand[];
  onSelect: (id: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactElement;
  shortcut?: boolean;
  title?: string;
  description?: string;
  searchLabel?: string;
  closeLabel?: string;
  emptyLabel?: string;
}

export function CommandPalette({
  commands,
  onSelect,
  open,
  defaultOpen = false,
  onOpenChange,
  trigger,
  shortcut = false,
  title = "Commands",
  description = "Find and run a command.",
  searchLabel = "Search commands",
  closeLabel = "Close commands",
  emptyLabel = "No matching commands.",
}: CommandPaletteProps) {
  const [visible, changeOpen] = useControlledValue(
    open,
    defaultOpen,
    onOpenChange,
  );
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState<string>();
  const field = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const listId = useId();
  const term = query.trim().toLocaleLowerCase("en");
  const results = term
    ? commands.filter(({ label, description, keywords }) =>
        [label, description, ...(keywords ?? [])]
          .join(" ")
          .toLocaleLowerCase("en")
          .includes(term),
      )
    : commands;
  const enabled = results.filter((command) => !command.disabled);
  const active =
    enabled.find((command) => command.id === focused) ?? enabled[0];
  const resultIndex = active ? results.indexOf(active) : -1;
  const activeId = resultIndex >= 0 ? `${listId}-${resultIndex}` : undefined;

  useEffect(() => {
    if (!shortcut) return;
    function keydown(event: globalThis.KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        !(event.metaKey || event.ctrlKey) ||
        event.key.toLowerCase() !== "k"
      )
        return;
      event.preventDefault();
      if (!visible) {
        opener.current =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        changeOpen(true);
      }
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [shortcut, visible, changeOpen]);

  useEffect(() => {
    if (visible && activeId)
      document.getElementById(activeId)?.scrollIntoView?.({ block: "nearest" });
  }, [visible, activeId]);

  function setOpen(next: boolean) {
    if (next) opener.current = null;
    if (!next) {
      setQuery("");
      setFocused(undefined);
    }
    changeOpen(next);
  }

  function choose(command: PaletteCommand) {
    if (command.disabled) return;
    setOpen(false);
    onSelect(command.id);
  }

  function keydown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.defaultPrevented) return;
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    } else if (event.key === "Enter" && active) {
      event.preventDefault();
      choose(active);
    } else if (
      (event.key === "ArrowDown" || event.key === "ArrowUp") &&
      active
    ) {
      event.preventDefault();
      const offset = event.key === "ArrowDown" ? 1 : -1;
      setFocused(
        enabled[
          (enabled.indexOf(active) + offset + enabled.length) % enabled.length
        ]?.id,
      );
    }
  }

  return (
    <Dialog open={visible} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent
        onOpenAutoFocus={(event) => {
          if (field.current) {
            event.preventDefault();
            field.current.focus();
          }
        }}
        onCloseAutoFocus={(event) => {
          if (opener.current?.isConnected) {
            event.preventDefault();
            opener.current.focus();
          }
          opener.current = null;
        }}
      >
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
        <Input
          ref={field}
          role="combobox"
          aria-label={searchLabel}
          aria-autocomplete="list"
          aria-expanded={results.length > 0}
          aria-controls={listId}
          aria-activedescendant={activeId}
          placeholder={searchLabel}
          value={query}
          onChange={(event) => {
            setQuery(event.currentTarget.value);
            setFocused(undefined);
          }}
          onKeyDown={keydown}
        />
        <ul
          role="listbox"
          aria-label="Available commands"
          id={listId}
          hidden={results.length === 0}
          className={styles.commands}
        >
          {results.map((command, index) => (
            <li
              role="option"
              key={command.id}
              id={`${listId}-${index}`}
              aria-selected={command.id === active?.id}
              aria-disabled={command.disabled || undefined}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(command)}
            >
              <strong>{command.label}</strong>
              {command.description && <span>{command.description}</span>}
            </li>
          ))}
        </ul>
        {results.length === 0 && (
          <p role="status" className={styles.emptyCommands}>
            {emptyLabel}
          </p>
        )}
        <DialogClose asChild>
          <Button variant="outline">{closeLabel}</Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
