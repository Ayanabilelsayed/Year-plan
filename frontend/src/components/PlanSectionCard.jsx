"use client";

import { motion } from "framer-motion";
import GoalCard from "@/components/GoalCard";

export default function PlanSectionCard({
  id,
  title,
  subtitle,
  ctrl,
  goals,
  loading,
  onQuickAdd,
  onDragStart,
  onDragOver,
  onDrop,
  onEdit,
  onDelete,
  children,
}) {
  const list = goals[id] || [];

  return (
    <motion.div
      initial={{ opacity: 1, y: 0, scale: 1 }}
      animate={ctrl}
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, id)}
      className="w-full rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm"
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold leading-snug">{title}</h3>
          <p className="text-[11px] text-[var(--hero-muted)]">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => onQuickAdd(id)}
          className="whitespace-nowrap rounded-lg border border-[var(--line)] bg-[var(--page)] px-2.5 py-1 text-[11px] font-medium text-[var(--accent-strong)]"
        >
          + Add here
        </button>
      </div>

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
              levelId={id}
              onDragStart={onDragStart}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}

      {children}
    </motion.div>
  );
}