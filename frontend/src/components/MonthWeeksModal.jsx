"use client";

import { motion, AnimatePresence } from "framer-motion";
import GoalCard from "@/components/GoalCard";
import { getMonthWeeks } from "@/data/planHierarchy";

export default function MonthWeeksModal({
  month,
  year,
  currentPeriod,
  selectedWeek,
  onSelectWeek,
  goals,
  loading,
  onClose,
  onQuickAdd,
  onDragStart,
  onDragOver,
  onDrop,
  onEdit,
  onDelete,
}) {
  const activeYear = year || currentPeriod?.year || null;
  const weeks =
    month && activeYear
      ? getMonthWeeks(activeYear, month.id)
      : [1, 2, 3, 4].map((number) => ({
          id: `w${number}`,
          number,
          label: `Week ${number}`,
          rangeLabel: "",
        }));

  return (
    <AnimatePresence>
      {month && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/40 backdrop-blur-xs">
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-full w-full max-w-md flex-col border-l border-[var(--line)] bg-[var(--surface)] p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between border-b border-[var(--line)] pb-4">
              <div>
                <h2 className="text-lg font-bold text-[var(--hero-ink)]">
                  {month.label}
                  {activeYear ? ` · ${activeYear}` : ""}
                </h2>
                <p className="text-xs text-[var(--hero-muted)]">
                  Weekly breakdown based on real month dates
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[var(--line)] bg-[var(--page)] px-3 py-1.5 text-xs font-medium text-[var(--ink)]"
              >
                Close
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto pr-1">
              {[
                { id: month.id, label: "Month Overview", isOverview: true },
                ...weeks.map((w) => ({
                  id: `${month.id}_${w.id}`,
                  weekId: w.id,
                  label: w.rangeLabel
                    ? `${w.label} (${w.rangeLabel})`
                    : w.label,
                  isSelected: selectedWeek === w.id,
                  isCurrent:
                    activeYear !== null &&
                    currentPeriod?.year === activeYear &&
                    currentPeriod?.monthId === month.id &&
                    currentPeriod?.weekId === w.id,
                })),
              ].map((section) => {
                const list = goals[section.id] || [];
                return (
                  <div
                    key={section.id}
                    onClick={() => {
                      if (section.weekId && onSelectWeek) {
                        onSelectWeek(section.weekId);
                      }
                    }}
                    onDragOver={onDragOver}
                    onDrop={(e) => onDrop(e, section.id)}
                    className={`rounded-xl border p-4 transition-colors ${
                      section.isSelected
                        ? "border-[var(--accent-strong)] bg-[var(--accent-strong)]/5"
                        : section.isOverview
                          ? "border-[var(--line)] bg-[var(--page)]/50"
                          : "cursor-pointer border-[var(--line)] bg-[var(--surface)]"
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <h3 className="text-xs font-bold text-[var(--ink)]">
                          {section.label}
                        </h3>
                        {section.isCurrent && (
                          <span className="rounded-full bg-[var(--accent-strong)]/15 px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-strong)]">
                            This week
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickAdd(section.id);
                        }}
                        className="rounded border border-[var(--line)] bg-[var(--surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent-strong)]"
                      >
                        + Add
                      </button>
                    </div>
                    {loading ? (
                      <p className="text-xs text-[var(--hero-muted)]">
                        Loading...
                      </p>
                    ) : !list.length ? (
                      <p className="text-xs text-[var(--hero-muted)]">
                        No goals added yet
                      </p>
                    ) : (
                      <ul className="mt-2 space-y-2">
                        {list.map((item) => (
                          <GoalCard
                            key={item.id}
                            item={item}
                            levelId={section.id}
                            onDragStart={onDragStart}
                            onEdit={onEdit}
                            onDelete={onDelete}
                          />
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}