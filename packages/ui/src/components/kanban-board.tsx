import { useEffect, useId, useRef, useState } from "react";
import { Select } from "./fields.js";
import styles from "../styles/advanced.module.css";

export interface DropTarget {
  id: string;
  label: string;
}
export interface DraggableItem {
  id: string;
  label: string;
  targetId: string;
  description?: string;
}
export type MoveItemHandler = (
  itemId: string,
  targetId: string,
  beforeId?: string,
) => void;

export interface DragAndDropProps {
  label: string;
  targets: readonly DropTarget[];
  items: readonly DraggableItem[];
  onMove: MoveItemHandler;
  emptyLabel?: string;
}

const dragType = "application/x-lucarix-item";

export function DragAndDrop({
  label,
  targets,
  items,
  onMove,
  emptyLabel = "No items.",
}: DragAndDropProps) {
  const scope = useId();
  const drag = useRef<string | null>(null);
  const focusAfterMove = useRef<{ id: string; targetId: string } | null>(null);
  const destinationControls = useRef(new Map<string, HTMLSelectElement>());
  const [hovered, setHovered] = useState<string>();
  const [announcement, setAnnouncement] = useState("");
  const itemsByTarget = new Map<string, DraggableItem[]>();
  for (const item of items) {
    const group = itemsByTarget.get(item.targetId);
    if (group) group.push(item);
    else itemsByTarget.set(item.targetId, [item]);
  }

  useEffect(() => {
    const pending = focusAfterMove.current;
    if (
      pending &&
      items.some(
        (item) => item.id === pending.id && item.targetId === pending.targetId,
      )
    ) {
      focusAfterMove.current = null;
      destinationControls.current.get(pending.id)?.focus();
    }
  }, [items]);

  function move(itemId: string, target: DropTarget, beforeId?: string) {
    const item = items.find(({ id }) => itemId === id);
    if (!item || beforeId === itemId) return;
    onMove(itemId, target.id, beforeId);
    setAnnouncement(`${item.label} moved to ${target.label}.`);
  }

  return (
    <section aria-label={label}>
      <div className={styles.lanes}>
        {targets.map((target) => {
          const group = itemsByTarget.get(target.id) ?? [];
          const headingId = `${scope}-${target.id}`;
          return (
            <section
              key={target.id}
              aria-labelledby={headingId}
              className={styles.lane}
              data-drag-over={hovered === target.id || undefined}
              onDragOver={(event) => {
                if (!drag.current) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                setHovered(target.id);
              }}
              onDragLeave={(event) => {
                if (
                  !(event.relatedTarget instanceof Node) ||
                  !event.currentTarget.contains(event.relatedTarget)
                )
                  setHovered(undefined);
              }}
              onDrop={(event) => {
                const itemId = drag.current;
                if (!itemId) return;
                event.preventDefault();
                const card =
                  event.target instanceof Element
                    ? event.target.closest<HTMLElement>("[data-drag-item]")
                    : null;
                move(itemId, target, card?.dataset.dragItem);
                drag.current = null;
                setHovered(undefined);
              }}
            >
              <h3 id={headingId}>{target.label}</h3>
              {group.length === 0 ? (
                <p>{emptyLabel}</p>
              ) : (
                <ul role="list" className={styles.cards}>
                  {group.map((item) => (
                    <li
                      key={item.id}
                      className={styles.dragCard}
                      data-drag-item={item.id}
                    >
                      <div
                        draggable
                        className={styles.dragHandle}
                        onDragStart={(event) => {
                          drag.current = item.id;
                          event.dataTransfer.effectAllowed = "move";
                          // Some browsers omit custom types at the drop target.
                          // The active item is tracked within this board.
                          event.dataTransfer.setData(dragType, "move");
                        }}
                        onDragEnd={() => {
                          drag.current = null;
                          setHovered(undefined);
                        }}
                      >
                        <strong>{item.label}</strong>
                        {item.description && <p>{item.description}</p>}
                      </div>
                      {targets.length > 1 && (
                        <Select
                          aria-label={`Move ${item.label}`}
                          value={target.id}
                          ref={(element) => {
                            if (element)
                              destinationControls.current.set(item.id, element);
                            else destinationControls.current.delete(item.id);
                          }}
                          onChange={(event) => {
                            const destination = targets.find(
                              ({ id }) => id === event.target.value,
                            );
                            if (destination) {
                              focusAfterMove.current = {
                                id: item.id,
                                targetId: destination.id,
                              };
                              move(item.id, destination);
                            }
                          }}
                        >
                          {targets.map(({ id, label }) => (
                            <option key={id} value={id}>
                              {label}
                            </option>
                          ))}
                        </Select>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
      <span className={styles.srOnly} role="status">
        {announcement}
      </span>
    </section>
  );
}

export interface KanbanCard extends Omit<DraggableItem, "targetId"> {
  columnId: string;
}
export interface KanbanBoardProps extends Omit<
  DragAndDropProps,
  "items" | "targets"
> {
  columns: readonly DropTarget[];
  cards: readonly KanbanCard[];
}

export function KanbanBoard({ columns, cards, ...props }: KanbanBoardProps) {
  return (
    <DragAndDrop
      {...props}
      targets={columns}
      items={cards.map(({ columnId, ...card }) => ({
        ...card,
        targetId: columnId,
      }))}
    />
  );
}
