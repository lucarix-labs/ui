import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { useControlledValue } from "./advanced-state.js";
import styles from "../styles/advanced.module.css";

export interface TreeNode {
  id: string;
  label: string;
  children?: readonly TreeNode[];
}

export interface TreeViewProps {
  nodes: readonly TreeNode[];
  label: string;
  expandedIds?: readonly string[];
  defaultExpandedIds?: readonly string[];
  onExpandedChange?: (ids: readonly string[]) => void;
  selectedId?: string | null;
  defaultSelectedId?: string;
  onSelectionChange?: (id: string | null) => void;
}

export function TreeView({
  nodes,
  label,
  expandedIds,
  defaultExpandedIds = [],
  onExpandedChange,
  selectedId,
  defaultSelectedId,
  onSelectionChange,
}: TreeViewProps) {
  const [expanded, setExpanded] = useControlledValue(
    expandedIds,
    defaultExpandedIds,
    onExpandedChange,
  );
  const [selected, setSelected] = useControlledValue(
    selectedId,
    defaultSelectedId ?? null,
    onSelectionChange,
  );
  const [focused, setFocused] = useState<string>();
  const refs = useRef(new Map<string, HTMLLIElement>());
  const open = new Set(expanded);
  const visible: { node: TreeNode; parent?: string }[] = [];

  function visit(items: readonly TreeNode[], parent?: string) {
    for (const node of items) {
      visible.push(parent === undefined ? { node } : { node, parent });
      if (open.has(node.id) && node.children) visit(node.children, node.id);
    }
  }
  visit(nodes);
  const tabStop =
    [focused, selected].find((id) =>
      visible.some(({ node }) => node.id === id),
    ) ?? visible[0]?.node.id;

  function focus(id: string | undefined) {
    if (id !== undefined) refs.current.get(id)?.focus();
  }

  function toggle(id: string) {
    setExpanded(
      open.has(id) ? expanded.filter((item) => item !== id) : [...expanded, id],
    );
  }

  function handleKey(event: KeyboardEvent<HTMLLIElement>, node: TreeNode) {
    if (event.target !== event.currentTarget) return;
    const index = visible.findIndex((item) => item.node === node);
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const expandKey = rtl ? "ArrowLeft" : "ArrowRight";
    const collapseKey = rtl ? "ArrowRight" : "ArrowLeft";

    switch (event.key) {
      case "ArrowUp":
        focus(visible[index - 1]?.node.id);
        break;
      case "ArrowDown":
        focus(visible[index + 1]?.node.id);
        break;
      case "Home":
        focus(visible[0]?.node.id);
        break;
      case "End":
        focus(visible[visible.length - 1]?.node.id);
        break;
      case expandKey:
        if (node.children?.length) {
          if (open.has(node.id)) focus(node.children[0]?.id);
          else toggle(node.id);
        }
        break;
      case collapseKey:
        if (node.children?.length && open.has(node.id)) toggle(node.id);
        else focus(visible[index]?.parent);
        break;
      case "Enter":
      case " ":
        setSelected(node.id);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  function renderNodes(items: readonly TreeNode[]) {
    return items.map((node, index) => {
      const branch = Boolean(node.children?.length);
      const isOpen = open.has(node.id);
      return (
        <li
          key={node.id}
          role="treeitem"
          aria-expanded={branch ? isOpen : undefined}
          aria-selected={selected === node.id}
          aria-posinset={index + 1}
          aria-setsize={items.length}
          tabIndex={tabStop === node.id ? 0 : -1}
          ref={(element) => {
            if (element) refs.current.set(node.id, element);
            else refs.current.delete(node.id);
          }}
          onFocus={(event) => {
            if (event.target === event.currentTarget) setFocused(node.id);
          }}
          onKeyDown={(event) => handleKey(event, node)}
          className={styles.treeNode}
        >
          <span
            className={styles.treeLabel}
            onClick={() => {
              focus(node.id);
              setSelected(node.id);
              if (branch) toggle(node.id);
            }}
          >
            <span aria-hidden="true" className={styles.treeMarker}>
              {branch ? (isOpen ? "−" : "+") : "•"}
            </span>
            {node.label}
          </span>
          {isOpen && node.children?.length ? (
            <ul role="group">{renderNodes(node.children)}</ul>
          ) : null}
        </li>
      );
    });
  }

  return (
    <ul role="tree" aria-label={label} className={styles.tree}>
      {renderNodes(nodes)}
    </ul>
  );
}
