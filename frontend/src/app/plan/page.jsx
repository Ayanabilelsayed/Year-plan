"use client";
import Link from "next/link";
import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import { useAnimationControls } from "framer-motion";
import Header from "@/components/Header";
import PlanSectionCard from "@/components/PlanSectionCard";
import QuarterMonthsList from "@/components/QuarterMonthsList";
import MonthWeeksModal from "@/components/MonthWeeksModal";
import { plansApi } from "@/lib/axios";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  QUARTERS,
  ALL_MONTHS,
  createInitialGoals,
  getCurrentPeriod,
  getMonthWeeks,
} from "@/data/planHierarchy";

const WAVE = {
  opacity: [0.45, 1, 0.88, 1],
  y: [14, -4, 3, 0],
  scale: [0.985, 1.01, 0.996, 1],
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
};

const moveItem = (prev, from, to, item) => ({
  ...prev,
  [from]: (prev[from] || []).filter((g) => g.id !== item.id),
  [to]: [...(prev[to] || []), { ...item, level: to }],
});

const getErrorMessage = (err, fallback) =>
  err?.response?.data?.message || err?.message || fallback;

const subscribe = () => () => {};
const getServerDateKey = () => "";
const getClientDateKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const getPeriodFromDateKey = (key) => {
  if (!key) return null;
  const [y, m, d] = key.split("-").map(Number);
  return getCurrentPeriod(new Date(y, m - 1, d));
};

export default function YearPlanMap() {
  const dateKey = useSyncExternalStore(
    subscribe,
    getClientDateKey,
    getServerDateKey,
  );
  const today = getPeriodFromDateKey(dateKey);
  const activeYear = today?.year ?? null;

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    level: "main",
    description: "",
  });
  const [editing, setEditing] = useState(null);
  const [dragged, setDragged] = useState(null);
  const [expandedMonth, setExpandedMonth] = useState(null);
  const [activeMonth, setActiveMonth] = useState(null);
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [goals, setGoals] = useState(createInitialGoals);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const mainCtrl = useAnimationControls();
  const halfCtrl = useAnimationControls();
  const qCtrl = useAnimationControls();
  const timers = useRef([]);

  useEffect(() => {
    mainCtrl.start(WAVE);
    timers.current = [
      setTimeout(() => halfCtrl.start(WAVE), 160),
      setTimeout(() => qCtrl.start(WAVE), 320),
    ];
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, [mainCtrl, halfCtrl, qCtrl]);

  useEffect(() => {
    if (!activeYear) return;

    let active = true;
    plansApi
      .list(activeYear)
      .then((res) => {
        if (active && res?.grouped) {
          setGoals({ ...createInitialGoals(), ...res.grouped });
        }
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, "Failed to load plans"));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeYear]);

  const openForm = (level, item = null, sourceLevel = null) => {
    setEditing(item ? { ...item, sourceLevel } : null);
    setForm({
      title: item?.title || "",
      description: item?.description || "",
      level,
    });
    setShowForm(true);
    setActiveMonth(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || saving) return;

    setSaving(true);
    setError("");
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      level: form.level,
      ...(activeYear ? { year: activeYear } : {}),
    };

    try {
      const saved = editing
        ? await plansApi.update(editing.id, payload)
        : await plansApi.create(payload);

      const savedData = saved?.data || saved;
      const item = {
        id: savedData?._id || savedData?.id || editing?.id || Date.now(),
        title: savedData?.title ?? payload.title,
        description: savedData?.description ?? payload.description,
        level: savedData?.level ?? payload.level,
        year: savedData?.year ?? activeYear,
      };

      setGoals((prev) =>
        editing
          ? moveItem(prev, editing.sourceLevel, form.level, item)
          : { ...prev, [form.level]: [...(prev[form.level] || []), item] },
      );

      setEditing(null);
      setForm((f) => ({ ...f, title: "", description: "" }));
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save goal"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, sourceLevel) => {
    const prev = goals;
    setError("");
    setGoals((g) => ({
      ...g,
      [sourceLevel]: (g[sourceLevel] || []).filter((x) => x.id !== id),
    }));
    if (editing?.id === id) {
      setEditing(null);
      setForm((f) => ({ ...f, title: "", description: "" }));
    }

    try {
      await plansApi.remove(id);
    } catch (err) {
      setGoals(prev);
      setError(getErrorMessage(err, "Failed to delete goal"));
    }
  };

  const handleDrop = async (e, targetLevel) => {
    e.preventDefault();
    if (!dragged) return;
    const { item, sourceLevel } = dragged;
    setDragged(null);
    if (sourceLevel === targetLevel) return;

    const prev = goals;
    setError("");
    setGoals((g) => moveItem(g, sourceLevel, targetLevel, item));

    try {
      await plansApi.update(item.id, { level: targetLevel });
    } catch (err) {
      setGoals(prev);
      setError(getErrorMessage(err, "Failed to move goal"));
    }
  };

  const cardProps = {
    goals,
    loading,
    onQuickAdd: (lvl) => openForm(lvl),
    onDragStart: (item, sourceLevel) => setDragged({ item, sourceLevel }),
    onDragOver: (e) => e.preventDefault(),
    onDrop: handleDrop,
    onEdit: openForm,
    onDelete: handleDelete,
  };

  const activeSelectedWeek = selectedWeek || today?.weekId || "w1";
  const selectedMonth = activeMonth?.id || expandedMonth || today?.monthId || "m1";
  const todoHref = today
    ? `/todo?year=${today.year}&month=${selectedMonth}&week=${activeSelectedWeek}`
    : "/todo";

  return (
    <div className="min-h-screen bg-[var(--page)] text-[var(--ink)] transition-colors duration-200">
      <Header />
      <main className="mx-auto max-w-6xl px-6 pb-8 pt-24">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-medium hover:bg-[var(--page)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[var(--hero-ink)]">
                Year Plan Map{activeYear ? ` · ${activeYear}` : ""}
              </h1>
              <p className="mt-1 text-sm text-[var(--hero-muted)]">
                Break your main year goal into 6-month halves, 3-month quarters,
                months, weeks, and days.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((s) => !s)}
            className="rounded-lg border border-[var(--accent-strong)]/30 bg-[var(--accent-strong)]/10 px-4 py-2 text-xs font-semibold text-[var(--accent-strong)] hover:bg-[var(--accent-strong)] hover:text-white"
          >
            {showForm ? "⌃ Hide Form" : "+ Add Goal"}
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-500">
            {error}
          </div>
        )}

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mb-10 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-sm"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold">
                {editing ? "Edit goal or task" : "Add a new goal or task"}
              </h2>
              {editing && (
                <button
                  type="button"
                  onClick={() => {
                    setEditing(null);
                    setShowForm(false);
                  }}
                  className="text-xs text-[var(--hero-muted)]"
                >
                  Cancel Edit
                </button>
              )}
            </div>
            <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Goal / Task title"
                className="rounded-lg border border-[var(--line)] bg-[var(--page)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-strong)]"
              />
              <select
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
                className="rounded-lg border border-[var(--line)] bg-[var(--page)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-strong)]"
              >
                <option value="main">Main Year Goal</option>
                <option value="h1">First 6 Months (H1)</option>
                <option value="h2">Second 6 Months (H2)</option>
                {QUARTERS.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.title} ({q.range})
                  </option>
                ))}
                {ALL_MONTHS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
                {ALL_MONTHS.flatMap((m) =>
                  activeYear
                    ? getMonthWeeks(activeYear, m.id).map((w) => (
                        <option
                          key={`${m.id}_${w.id}`}
                          value={`${m.id}_${w.id}`}
                        >
                          {`${m.label} — ${w.label} (${w.rangeLabel})`}
                        </option>
                      ))
                    : [1, 2, 3, 4].map((w) => (
                        <option key={`${m.id}_w${w}`} value={`${m.id}_w${w}`}>
                          {`${m.label} — Week ${w}`}
                        </option>
                      )),
                )}
              </select>
            </div>
            <div className="flex flex-col gap-4 md:flex-row md:items-end">
              <input
                type="text"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Description (optional)"
                className="flex-1 rounded-lg border border-[var(--line)] bg-[var(--page)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-strong)]"
              />
              <button
                type="submit"
                disabled={saving}
                className="whitespace-nowrap rounded-lg bg-[var(--accent-strong)] px-6 py-2.5 text-sm font-medium text-white disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editing
                    ? "Save Changes"
                    : "+ Add to Map"}
              </button>
            </div>
          </form>
        )}

        <div className="flex flex-col items-center">
          <div className="w-full max-w-2xl">
            <PlanSectionCard
              id="main"
              title="Main Year Goal"
              subtitle="Splits into 6 months + 6 months"
              ctrl={mainCtrl}
              {...cardProps}
            />
          </div>

          <div className="h-6 w-px bg-[var(--line)]" />
          <div className="hidden h-px w-1/2 bg-[var(--line)] md:block" />

          <div className="mt-6 grid w-full grid-cols-1 gap-6 md:mt-0 md:grid-cols-2">
            {[
              { id: "h1", title: "First 6 Months (H1)", subtitle: "Jan - Jun" },
              {
                id: "h2",
                title: "Second 6 Months (H2)",
                subtitle: "Jul - Dec",
              },
            ].map((h) => (
              <div key={h.id} className="flex flex-col items-center">
                <div className="hidden h-6 w-px bg-[var(--line)] md:block" />
                <PlanSectionCard {...h} ctrl={halfCtrl} {...cardProps} />
              </div>
            ))}
          </div>

          <div className="h-6 w-px bg-[var(--line)]" />

          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {QUARTERS.map((q) => (
              <PlanSectionCard
                key={q.id}
                id={q.id}
                title={q.title}
                subtitle={q.range}
                ctrl={qCtrl}
                {...cardProps}
              >
                <QuarterMonthsList
                  months={q.months}
                  goals={goals}
                  loading={loading}
                  expandedMonth={expandedMonth}
                  onToggleMonth={setExpandedMonth}
                  onQuickAdd={(lvl) => openForm(lvl)}
                  onOpenWeeks={setActiveMonth}
                  onDragStart={(item, sourceLevel) =>
                    setDragged({ item, sourceLevel })
                  }
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  onEdit={openForm}
                  onDelete={handleDelete}
                />
              </PlanSectionCard>
            ))}
          </div>
        </div>

        <div className="mt-8 flex justify-end">
          <Link
            href={todoHref}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-strong)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
          >
            Today
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>

      <MonthWeeksModal
        month={activeMonth}
        year={activeYear}
        currentPeriod={today}
        goals={goals}
        loading={loading}
        selectedWeek={activeSelectedWeek}
        onSelectWeek={setSelectedWeek}
        onClose={() => setActiveMonth(null)}
        onQuickAdd={(lvl) => openForm(lvl)}
        onDragStart={(item, sourceLevel) => setDragged({ item, sourceLevel })}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onEdit={openForm}
        onDelete={handleDelete}
      />
    </div>
  );
}