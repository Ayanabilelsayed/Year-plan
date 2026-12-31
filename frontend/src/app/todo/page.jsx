"use client";

import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import { plansApi } from "@/lib/axios";
import {
  ALL_MONTHS,
  getCurrentPeriod,
  getMonthWeeks,
  normalizeMonthId,
  normalizeWeekId,
  parseYearParam,
} from "@/data/planHierarchy";
import {
  Check,
  Trash2,
  Pencil,
  Plus,
  X,
  CalendarDays,
  Sparkles,
} from "lucide-react";

const COLORS = [
  "#f472b6",
  "#a78bfa",
  "#60a5fa",
  "#fbbf24",
  "#34d399",
  "#fb7185",
];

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

function TodoContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const dateKey = useSyncExternalStore(
    subscribe,
    getClientDateKey,
    getServerDateKey
  );
  const today = getPeriodFromDateKey(dateKey);

  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [selectedWeek, setSelectedWeek] = useState(null);

  const year =
    selectedYear ??
    (today ? parseYearParam(searchParams.get("year"), today.year) : null);
  const month =
    selectedMonth ??
    (today ? normalizeMonthId(searchParams.get("month"), today.monthId) : null);
  const week =
    selectedWeek ??
    (today ? normalizeWeekId(searchParams.get("week"), today.weekId) : null);

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [confetti, setConfetti] = useState([]);

  useEffect(() => {
    if (!year || !month || !week) return;

    const params = new URLSearchParams();
    params.set("year", String(year));
    params.set("month", month);
    params.set("week", week);

    router.replace(`/todo?${params.toString()}`, { scroll: false });
  }, [year, month, week, router]);

  useEffect(() => {
    if (!year || !month || !week) return;

    let active = true;

    const loadTasks = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await plansApi.list(year);
        const allGoals = response?.data || [];

        if (active) {
          setTasks(
            allGoals.filter((goal) => goal.level === `${month}_${week}`)
          );
        }
      } catch (err) {
        if (active) {
          setError(
            err?.response?.data?.message || "Failed to load your tasks."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadTasks();

    return () => {
      active = false;
    };
  }, [year, month, week]);

  if (!today || !year || !month || !week) {
    return (
      <div className="min-h-screen bg-[var(--page)] text-[var(--ink)]">
        <Header />
        <div className="pt-32 text-center text-sm text-[var(--hero-muted)]">
          Loading...
        </div>
      </div>
    );
  }

  const monthWeeks = getMonthWeeks(year, month);
  const selectedWeekInfo =
    monthWeeks.find((item) => item.id === week) || monthWeeks[0];

  const selectedMonthName =
    ALL_MONTHS.find((item) => item.id === month)?.label.replace(
      /^\d+\.\s*/,
      ""
    ) || "December";

  const yearOptions = Array.from(
    new Set([today.year - 1, today.year, today.year + 1, today.year + 2, year])
  ).sort((a, b) => a - b);

  const isCurrentWeek =
    year === today.year && month === today.monthId && week === today.weekId;

  const completedTasks = tasks.filter((task) => task.done).length;

  const progress =
    tasks.length > 0
      ? Math.round((completedTasks / tasks.length) * 100)
      : 0;

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setEditingId(null);
  };

  const handleGoToToday = () => {
    setSelectedYear(today.year);
    setSelectedMonth(today.monthId);
    setSelectedWeek(today.weekId);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || saving) return;

    setSaving(true);
    setError("");

    const payload = {
      title: title.trim(),
      description: description.trim(),
      level: `${month}_${week}`,
      year,
    };

    try {
      if (editingId) {
        const response = await plansApi.update(editingId, payload);
        const updatedTask = response?.data || response;

        setTasks((current) =>
          current.map((task) =>
            String(task._id || task.id) === String(editingId)
              ? { ...task, ...updatedTask }
              : task
          )
        );
      } else {
        const response = await plansApi.create(payload);
        const newTask = response?.data || response;

        setTasks((current) => [...current, newTask]);
      }

      resetForm();
    } catch (err) {
      setError(
        err?.response?.data?.message || "Failed to save the task."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (task) => {
    setEditingId(task._id || task.id);
    setTitle(task.title || "");
    setDescription(task.description || "");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (task) => {
    const id = task._id || task.id;

    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    const previousTasks = tasks;

    setTasks((current) =>
      current.filter((item) => String(item._id || item.id) !== String(id))
    );

    setError("");

    try {
      await plansApi.remove(id);

      if (String(editingId) === String(id)) {
        resetForm();
      }
    } catch (err) {
      setTasks(previousTasks);
      setError(
        err?.response?.data?.message || "Failed to delete the task."
      );
    }
  };

  const handleToggle = async (task) => {
    const id = task._id || task.id;
    const nextDone = !task.done;
    const previousTasks = tasks;

    setTasks((current) =>
      current.map((item) =>
        String(item._id || item.id) === String(id)
          ? { ...item, done: nextDone }
          : item
      )
    );

    if (nextDone) {
      setConfetti(
        Array.from({ length: 35 }, (_, index) => ({
          id: `${Date.now()}-${index}`,
          left: Math.random() * 100,
          delay: Math.random() * 0.7,
          color: COLORS[index % COLORS.length],
          rotation: Math.random() * 360,
        }))
      );

      window.setTimeout(() => setConfetti([]), 2500);
    }

    try {
      await plansApi.update(id, { done: nextDone });
    } catch (err) {
      setTasks(previousTasks);
      setError(
        err?.response?.data?.message || "Failed to update task status."
      );
    }
  };

  return (
    <div className="min-h-screen bg-[var(--page)] text-[var(--ink)]">
      <style jsx global>{`
        @keyframes confetti-fall {
          0% {
            transform: translate3d(0, -20px, 0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translate3d(30px, 100vh, 0) rotate(720deg);
            opacity: 0;
          }
        }
      `}</style>

      <Header />

      <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
        {confetti.map((piece) => (
          <span
            key={piece.id}
            className="absolute top-0 h-3 w-2 rounded-sm"
            style={{
              left: `${piece.left}%`,
              backgroundColor: piece.color,
              transform: `rotate(${piece.rotation}deg)`,
              animation: `confetti-fall 2.2s ease-in forwards`,
              animationDelay: `${piece.delay}s`,
            }}
          />
        ))}
      </div>

      <main className="mx-auto max-w-4xl px-5 pb-16 pt-28">
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[var(--accent-strong)]">
            <CalendarDays className="h-4 w-4" />
            My weekly tasks
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[var(--hero-ink)]">
            Make Every Day Count
          </h1>

          <p className="mt-2 text-sm text-[var(--hero-muted)]">
            Your tasks from Year Plan, organized by year, month, and real week
            dates.
          </p>

          <Link
            href="/plan"
            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-5 py-3 text-sm font-semibold text-[var(--ink)] transition hover:opacity-80"
          >
            ← Back to Plan
          </Link>
        </div>

        <section className="mb-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-[var(--accent-strong)]" />
              <h2 className="text-sm font-semibold">Choose your period</h2>
            </div>

            {!isCurrentWeek && (
              <button
                type="button"
                onClick={handleGoToToday}
                className="rounded-lg bg-[var(--accent-strong)]/10 px-3 py-1.5 text-xs font-semibold text-[var(--accent-strong)] transition hover:bg-[var(--accent-strong)] hover:text-white"
              >
                Back to this week
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-2 block text-xs font-medium text-[var(--hero-muted)]">
                Year
              </label>

              <select
                value={year}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-4 py-3 text-sm outline-none focus:border-[var(--accent-strong)]"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-[var(--hero-muted)]">
                Month
              </label>

              <select
                value={month}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-4 py-3 text-sm outline-none focus:border-[var(--accent-strong)]"
              >
                {ALL_MONTHS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label.replace(/^\d+\.\s*/, "")}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-[var(--hero-muted)]">
                Week
              </label>

              <select
                value={week}
                onChange={(e) => setSelectedWeek(e.target.value)}
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-4 py-3 text-sm outline-none focus:border-[var(--accent-strong)]"
              >
                {monthWeeks.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label} ({item.rangeLabel})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="mb-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">
                {selectedMonthName} {year} · {selectedWeekInfo.label} (
                {selectedWeekInfo.rangeLabel})
              </h2>
              <p className="mt-1 text-xs text-[var(--hero-muted)]">
                {completedTasks} of {tasks.length} tasks completed ·{" "}
                {selectedWeekInfo.days} days in this week
              </p>
            </div>

            <span className="text-xl font-bold text-[var(--accent-strong)]">
              {progress}%
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-[var(--page)]">
            <div
              className="h-full rounded-full bg-[var(--accent-strong)] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </div>
        )}

        <section className="mb-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">
              {editingId ? "Edit task" : "Add a new task"}
            </h2>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="flex items-center gap-1 text-xs text-[var(--hero-muted)]"
              >
                <X className="h-4 w-4" />
                Cancel
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What do you want to accomplish?"
              required
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-4 py-3 text-sm outline-none focus:border-[var(--accent-strong)]"
            />

            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optional)"
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-4 py-3 text-sm outline-none focus:border-[var(--accent-strong)]"
            />

            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-strong)] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {editingId ? (
                <Pencil className="h-4 w-4" />
              ) : (
                <Plus className="h-4 w-4" />
              )}

              {saving
                ? "Saving..."
                : editingId
                  ? "Save Changes"
                  : "Add to Plan"}
            </button>
          </form>
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold">Your tasks</h2>
            <span className="text-xs text-[var(--hero-muted)]">
              {tasks.length} tasks
            </span>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--hero-muted)]">
              Loading your tasks...
            </div>
          ) : tasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface)] px-5 py-12 text-center">
              <Sparkles className="mx-auto mb-3 h-8 w-8 text-[var(--accent-strong)]" />
              <h3 className="font-semibold">No tasks yet</h3>
              <p className="mt-2 text-sm text-[var(--hero-muted)]">
                Add a task here or create one in your Year Plan.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => {
                const id = task._id || task.id;

                return (
                  <article
                    key={id}
                    className={`flex items-start gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm transition-all ${
                      task.done ? "opacity-75" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleToggle(task)}
                      aria-label={
                        task.done
                          ? "Mark task as incomplete"
                          : "Mark task as complete"
                      }
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                        task.done
                          ? "border-[var(--accent-strong)] bg-[var(--accent-strong)] text-white"
                          : "border-violet-400/70 bg-white/5 hover:border-[var(--accent-strong)] dark:border-violet-300/70 dark:bg-white/10"
                      }`}
                    >
                      {task.done && <Check className="h-4 w-4" />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <h3
                        className={`break-words text-sm font-semibold ${
                          task.done
                            ? "text-[var(--hero-muted)] line-through"
                            : "text-[var(--ink)]"
                        }`}
                      >
                        {task.title}
                      </h3>

                      {task.description && (
                        <p
                          className={`mt-1 break-words text-xs ${
                            task.done
                              ? "text-[var(--hero-muted)] line-through"
                              : "text-[var(--hero-muted)]"
                          }`}
                        >
                          {task.description}
                        </p>
                      )}

                      <span
                        className={`mt-2 inline-block rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          task.done
                            ? "bg-green-500/10 text-green-600"
                            : "bg-[var(--accent-strong)]/10 text-[var(--accent-strong)]"
                        }`}
                      >
                        {task.done ? "Completed" : "In progress"}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(task)}
                        aria-label="Edit task"
                        className="rounded-lg p-2 text-[var(--hero-muted)] transition-colors hover:bg-[var(--page)] hover:text-[var(--accent-strong)]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(task)}
                        aria-label="Delete task"
                        className="rounded-lg p-2 text-[var(--hero-muted)] transition-colors hover:bg-red-500/10 hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default function TodoPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--page)]">
          <Header />
          <div className="pt-32 text-center text-sm text-[var(--hero-muted)]">
            Loading...
          </div>
        </div>
      }
    >
      <TodoContent />
    </Suspense>
  );
}