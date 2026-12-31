"use client";

export default function GoalCard({ item, levelId, onDragStart, onEdit, onDelete }) {
  return (
    <li
      draggable
      onDragStart={() => onDragStart(item, levelId)}
      className="cursor-grab rounded-lg border border-[var(--line)] bg-[var(--page)] px-3 py-2 text-xs active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-[var(--ink)]">{item.title}</p>
          {item.description && (
            <p className="mt-0.5 text-[var(--hero-muted)]">{item.description}</p>
          )}
        </div>
        <div className="flex shrink-0 gap-1">
          <button
            type="button"
            onClick={() => onEdit(levelId, item, levelId)}
            className="rounded border border-[var(--line)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--accent-strong)]"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete(item.id, levelId)}
            className="rounded border border-[var(--line)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-medium text-red-500"
          >
            Delete
          </button>
        </div>
      </div>
    </li>
  );
}