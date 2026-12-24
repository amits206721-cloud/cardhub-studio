"use client";

import React from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Eye,
  EyeOff,
  GripVertical,
  Image as ImageIcon,
  Lock,
  Minus,
  Shapes,
  Type,
  Unlock,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface LayerItem {
  id: string;
  index: number;
  name: string;
  type: string;
  visible: boolean;
  locked: boolean;
  selected: boolean;
}

function SortableLayerRow({
  item,
  onSelect,
  onToggleVisible,
  onToggleLock,
}: {
  item: LayerItem;
  onSelect: (index: number) => void;
  onToggleVisible: (index: number) => void;
  onToggleLock: (index: number) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const Icon =
    item.type === "i-text" || item.type === "text" || item.type === "textbox"
      ? Type
      : item.type === "image"
      ? ImageIcon
      : item.type === "line"
      ? Minus
      : Shapes;

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={() => onSelect(item.index)}
      className={cn(
        "flex cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-2 text-xs transition",
        item.selected
          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]"
          : "border-[var(--border)] bg-[var(--surface-solid)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]",
        isDragging && "z-20 opacity-80 shadow-md"
      )}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        onClick={(e) => e.stopPropagation()}
        className="cursor-grab touch-none text-[var(--subtle)] hover:text-[var(--text)]"
        aria-label="Drag to reorder layer"
      >
        <GripVertical className="h-3.5 w-3.5" />
      </button>

      <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
      <span className="flex-1 truncate font-medium">{item.name}</span>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleLock(item.index);
        }}
        className="rounded-md p-1 text-[var(--muted)] hover:bg-[var(--surface-hover)]"
        title={item.locked ? "Unlock layer" : "Lock layer"}
      >
        {item.locked ? <Lock className="h-3 w-3 text-amber-600" /> : <Unlock className="h-3 w-3" />}
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleVisible(item.index);
        }}
        className="rounded-md p-1 text-[var(--muted)] hover:bg-[var(--surface-hover)]"
        title={item.visible ? "Hide layer" : "Show layer"}
      >
        {item.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3 opacity-50" />}
      </button>
    </div>
  );
}

export function LayersPanel({
  layers,
  onSelect,
  onToggleVisible,
  onToggleLock,
  onReorder,
}: {
  layers: LayerItem[];
  onSelect: (canvasIndex: number) => void;
  onToggleVisible: (canvasIndex: number) => void;
  onToggleLock: (canvasIndex: number) => void;
  onReorder: (fromDisplayIdx: number, toDisplayIdx: number) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = layers.findIndex((l) => l.id === active.id);
    const newIdx = layers.findIndex((l) => l.id === over.id);
    if (oldIdx !== -1 && newIdx !== -1) {
      onReorder(oldIdx, newIdx);
    }
  }

  if (layers.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-6 text-center text-xs text-[var(--muted)]">
        No layers yet. Add text, shapes, or images to start composing.
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={layers.map((l) => l.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-1.5">
          {layers.map((item) => (
            <SortableLayerRow
              key={item.id}
              item={item}
              onSelect={onSelect}
              onToggleVisible={onToggleVisible}
              onToggleLock={onToggleLock}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
