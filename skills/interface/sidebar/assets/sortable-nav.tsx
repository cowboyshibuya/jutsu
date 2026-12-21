import { closestCenter, DndContext, MouseSensor, TouchSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@example/design-system/cn";

/**
 * A sidebar section's rows, in an order you drag to change. A press only starts a drag after 5px
 * (a hold on touch), so a click still opens the row. The new order shows at once and is handed
 * to `onReorder`; it follows `items` again whenever they change. Without `onReorder`, a plain list.
 * Pointer only: Enter and Space stay the rows' own (they open them).
 */
export function SortableNav<T>({
  items,
  id,
  render,
  onReorder,
}: {
  items: readonly T[];
  id: (item: T) => string;
  render: (item: T) => ReactNode;
  onReorder?: (ids: string[]) => void;
}) {
  const incoming = useMemo(() => items.map(id), [items, id]);
  const [order, setOrder] = useState(incoming);
  const signature = JSON.stringify(incoming);
  // Follows the source when it changes (a favourite added, the server's order arriving).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setOrder(incoming), [signature]);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
  );
  const byId = useMemo(() => new Map(items.map((item) => [id(item), item])), [items, id]);
  const shown = order.map((key) => byId.get(key)).filter((item): item is T => item !== undefined);
  if (!onReorder)
    return (
      <>
        {items.map((item) => (
          <div key={id(item)}>{render(item)}</div>
        ))}
      </>
    );
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => {
        if (!over || active.id === over.id) return;
        const next = arrayMove(order, order.indexOf(String(active.id)), order.indexOf(String(over.id)));
        setOrder(next);
        onReorder(next);
      }}
    >
      <SortableContext items={order} strategy={verticalListSortingStrategy}>
        {shown.map((item) => (
          <SortableRow key={id(item)} id={id(item)}>
            {render(item)}
          </SortableRow>
        ))}
      </SortableContext>
    </DndContext>
  );
}

function SortableRow({ id, children }: { id: string; children: ReactNode }) {
  const { setNodeRef, listeners, transform, transition, isDragging } = useSortable({ id });
  // The click that ends a drag lands on the row's link: it must not open it.
  const dragged = useRef(false);
  useEffect(() => {
    if (isDragging) dragged.current = true;
    else if (dragged.current) {
      const timer = setTimeout(() => (dragged.current = false));
      return () => clearTimeout(timer);
    }
  }, [isDragging]);
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      onClickCapture={(event) => {
        if (!dragged.current) return;
        event.preventDefault();
        event.stopPropagation();
        dragged.current = false;
      }}
      // Only the vertical part of the drag: rows stay in their column.
      style={{
        transform: transform ? `translate3d(0, ${Math.round(transform.y)}px, 0)` : undefined,
        transition,
      }}
      className={cn(
        "relative",
        isDragging && "z-10 rounded-field bg-surface shadow-card [&_a]:cursor-grabbing",
      )}
    >
      {children}
    </div>
  );
}
