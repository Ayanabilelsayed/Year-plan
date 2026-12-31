"use client";

import GoalCard from "@/components/GoalCard";

export default function QuarterMonthsList({
  months,
  goals,
  loading,
  expandedMonth,
  onToggleMonth,
  onQuickAdd,
  onOpenWeeks,
  onDragStart,
  onDragOver,
  onDrop,
  onEdit,
  onDelete,
}) {
  return (
    <div className="mt-3 space-y-2 border-t border-[var(--line)] pt-3">
      {months.map((m) => {
        const open = expandedMonth === m.id;
        const list = goals[m.id] || [];
        return (
          <div
            key={m.id}
            onDragOver={onDragOver}
            onDrop={(e) => onDrop(e, m.id)}
            className="rounded-xl border border-[var(--line)] bg-[var(--page)]/70 p-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onToggleMonth(open ? null : m.id)}
                className="flex flex-1 items-center justify-between text-left text-xs font-semibold"
              >
                <span>{m.label}</span>
                <span className="text-[10px] font-normal text-[var(--hero-muted)]">
                  {list.length ? `${list.length} • ` : ""}
                  {open ? "⌃" : "⌄"}
                </span>
              </button>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => onQuickAdd(m.id)}
                  className="rounded border border-[var(--line)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--accent-strong)]"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => onOpenWeeks(m)}
                  className="rounded border border-[var(--line)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-medium"
                >
                  Weeks
                </button>
              </div>
            </div>

            {open && (
              <div className="mt-2 border-t border-[var(--line)] pt-2">
                {loading ? (
                  <p className="text-xs text-[var(--hero-muted)]">Loading...</p>
                ) : !list.length ? (
                  <p className="text-xs text-[var(--hero-muted)]">No goals added yet</p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {list.map((item) => (
                      <GoalCard
                        key={item.id}
                        item={item}
                        levelId={m.id}
                        onDragStart={onDragStart}
                        onEdit={onEdit}
                        onDelete={onDelete}
                      />
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}