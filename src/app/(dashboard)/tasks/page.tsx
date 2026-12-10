"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpDown,
  Calendar,
  Check,
  CheckSquare,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { celebrate, announceAchievements } from "@/lib/celebrate";
import { cn } from "@/lib/utils";
import { ITask, Priority, TaskStatus } from "@/types";

const PRIORITY_ACCENT: Record<Priority, string> = {
  urgent: "bg-red-400",
  high: "bg-amber-400",
  medium: "bg-olive-sage",
  low: "bg-olive-sage/40",
};

const PRIORITY_WEIGHT: Record<Priority, number> = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
};

/** Tiny inline progress ring so completion lives in the header, not its own row. */
function CompletionRing({ percent }: { percent: number }) {
  const radius = 8;
  const circumference = 2 * Math.PI * radius;

  return (
    <span className="flex items-center gap-1.5 rounded-full border border-cream-warm bg-white/70 py-0.5 pl-1 pr-2">
      <svg width="18" height="18" viewBox="0 0 20 20" className="shrink-0">
        <circle cx="10" cy="10" r={radius} fill="none" stroke="#E8E7D8" strokeWidth="2.5" />
        <motion.circle
          cx="10"
          cy="10"
          r={radius}
          fill="none"
          stroke="#65764B"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={false}
          animate={{ strokeDashoffset: circumference - (percent / 100) * circumference }}
          transition={{ type: "spring", stiffness: 90, damping: 20 }}
          transform="rotate(-90 10 10)"
        />
      </svg>
      <span className="text-[10px] font-bold tabular-nums text-olive-deep">{percent}%</span>
    </span>
  );
}

/** Turns a due date into a short, human label ("Today", "Tomorrow", "3d overdue"). */
function formatDue(dateStr: string) {
  const target = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(target);
  due.setHours(0, 0, 0, 0);
  const days = Math.round((due.getTime() - today.getTime()) / 86_400_000);

  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days < 7) return target.toLocaleDateString(undefined, { weekday: "short" });
  return target.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function TasksPage() {
  const { success, error, toast } = useToast();
  const [tasks, setTasks] = useState<ITask[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "completed">("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"date" | "priority">("date");

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<ITask | null>(null);
  const [modalTitle, setModalTitle] = useState("");
  const [modalDesc, setModalDesc] = useState("");
  const [modalPriority, setModalPriority] = useState<Priority>("medium");
  const [modalDueDate, setModalDueDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Quick add
  const [quickTitle, setQuickTitle] = useState("");
  const [quickSaving, setQuickSaving] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/tasks");
      if (res.ok) {
        const data = await res.json();
        setTasks(data.tasks || []);
      }
    } catch (err) {
      console.error("Failed to load tasks", err);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setModalTitle("");
    setModalDesc("");
    setModalPriority("medium");
    setModalDueDate("");
    setIsModalOpen(true);
  };

  const openEditModal = (task: ITask) => {
    setEditingTask(task);
    setModalTitle(task.title);
    setModalDesc(task.description || "");
    setModalPriority(task.priority);
    setModalDueDate(task.dueDate ? task.dueDate.split("T")[0] : "");
    setIsModalOpen(true);
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalTitle.trim()) {
      error("Title required", "Please provide a title for the task.");
      return;
    }

    setSubmitting(true);
    try {
      const payload: any = {
        title: modalTitle.trim(),
        description: modalDesc,
        priority: modalPriority,
      };
      // On edit, an empty date should clear the old one instead of leaving it behind.
      if (editingTask) {
        payload.dueDate = modalDueDate ? new Date(modalDueDate).toISOString() : null;
      } else if (modalDueDate) {
        payload.dueDate = new Date(modalDueDate).toISOString();
      }

      if (editingTask) {
        const res = await fetch(`/api/tasks/${editingTask._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to update task");
        const updated = await res.json();
        setTasks((prev) =>
          prev.map((t) => (t._id === editingTask._id ? updated.task : t))
        );
        success("Task updated", "Your changes are saved.");
      } else {
        const res = await fetch("/api/tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to create task");
        const created = await res.json();
        setTasks((prev) => [created.task, ...prev]);
        setFilterStatus("all");
        success("Task added", "It's now on your list.");
      }
      setIsModalOpen(false);
    } catch (err: any) {
      error("Save error", err.message || "Could not save task.");
    } finally {
      setSubmitting(false);
    }
  };

  const quickAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = quickTitle.trim();
    if (!title || quickSaving) return;

    setQuickSaving(true);
    setQuickTitle("");
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, priority: "medium" }),
      });
      if (!res.ok) throw new Error("Failed to create task");
      const created = await res.json();
      setTasks((prev) => [created.task, ...prev]);
      setFilterStatus("all");
    } catch (err) {
      error("Couldn't add task", "Give it another try in a moment.");
    } finally {
      setQuickSaving(false);
    }
  };

  const toggleTaskStatus = async (task: ITask) => {
    const newStatus: TaskStatus = task.status === "completed" ? "pending" : "completed";

    // Optimistic update
    setTasks((prev) =>
      prev.map((t) =>
        t._id === task._id
          ? {
              ...t,
              status: newStatus,
              completedAt:
                newStatus === "completed" ? new Date().toISOString() : undefined,
            }
          : t
      )
    );

    try {
      const res = await fetch(`/api/tasks/${task._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          completedAt: newStatus === "completed" ? new Date().toISOString() : null,
        }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      if (newStatus === "completed") {
        celebrate("small");
        success("Nice work", "One task off your plate.");
      }

      // The API reports anything it just unlocked so it can be celebrated here.
      const json = await res.json().catch(() => null);
      announceAchievements(json?.unlockedAchievements, toast);
    } catch (err) {
      error("Error", "Could not update the task. Reverting.");
      fetchTasks();
    }
  };

  const deleteTask = async (id: string) => {
    if (!confirm("Delete this task?")) return;
    setTasks((prev) => prev.filter((t) => t._id !== id));
    try {
      const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete task");
      success("Task deleted");
    } catch (err) {
      error("Error", "Could not delete the task.");
      fetchTasks();
    }
  };

  const counts = useMemo(
    () => ({
      all: tasks.length,
      pending: tasks.filter((t) => t.status === "pending").length,
      completed: tasks.filter((t) => t.status === "completed").length,
    }),
    [tasks]
  );

  const completion = counts.all
    ? Math.round((counts.completed / counts.all) * 100)
    : 0;

  const sortedTasks = useMemo(() => {
    const filtered = tasks.filter((t) => {
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        t.title.toLowerCase().includes(query) ||
        (t.description || "").toLowerCase().includes(query);
      const matchesStatus = filterStatus === "all" || t.status === filterStatus;
      const matchesPriority =
        filterPriority === "all" || t.priority === filterPriority;
      return matchesSearch && matchesStatus && matchesPriority;
    });

    const dueValue = (task: ITask) =>
      task.dueDate ? new Date(task.dueDate).getTime() : Number.POSITIVE_INFINITY;

    return filtered.sort((a, b) => {
      // Finished work always settles at the bottom.
      if (a.status !== b.status) return a.status === "completed" ? 1 : -1;

      if (sortBy === "priority") {
        const byPriority = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        if (byPriority !== 0) return byPriority;
      }
      return dueValue(a) - dueValue(b);
    });
  }, [tasks, searchQuery, filterStatus, filterPriority, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== "" || filterStatus !== "all" || filterPriority !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setFilterStatus("all");
    setFilterPriority("all");
  };

  return (
    <div className="space-y-4">
      {/* Header — completion lives inline, no extra row */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold tracking-tight text-content-dark sm:text-2xl">
              Tasks
            </h1>
            {counts.all > 0 && <CompletionRing percent={completion} />}
          </div>
          <p className="mt-0.5 truncate text-xs text-content-muted">
            {counts.all === 0
              ? "A clear list keeps a clear mind."
              : `${counts.completed} done · ${counts.pending} open`}
          </p>
        </div>
        <Button onClick={openCreateModal} size="sm" className="gap-1.5 shrink-0">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add task</span>
        </Button>
      </div>

      {/* Quick add — most tasks shouldn't need a modal */}
      <form
        onSubmit={quickAddTask}
        className="flex items-center gap-2 rounded-xl border border-cream-warm bg-white/70 px-3 py-2 shadow-subtle transition-colors focus-within:border-olive focus-within:bg-white"
      >
        <Plus className="h-4 w-4 shrink-0 text-content-muted" />
        <input
          value={quickTitle}
          onChange={(e) => setQuickTitle(e.target.value)}
          placeholder="Add a task, press Enter"
          aria-label="Quick add task"
          className="min-w-0 flex-1 bg-transparent text-sm text-content-dark placeholder:text-content-muted/60 focus:outline-none"
        />
        <AnimatePresence>
          {quickTitle.trim() && (
            <motion.span
              initial={{ opacity: 0, scale: 0.9, x: 4 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.9, x: 4 }}
              className="shrink-0 rounded-md border border-cream-warm bg-cream-warm/60 px-1.5 py-0.5 text-[10px] font-bold text-content-muted"
            >
              Enter
            </motion.span>
          )}
        </AnimatePresence>
      </form>

      {/* Single-line toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-1 items-center gap-1 rounded-xl border border-cream-warm bg-white/70 p-1 sm:flex-none">
          {(["all", "pending", "completed"] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={cn(
                "relative flex-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold capitalize transition-colors sm:flex-none",
                filterStatus === status
                  ? "text-cream-ivory"
                  : "text-content-muted hover:text-content-dark"
              )}
            >
              {filterStatus === status && (
                <motion.span
                  layoutId="task-filter-pill"
                  className="absolute inset-0 rounded-lg bg-olive-deep"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative z-10">
                {status === "completed" ? "Done" : status}{" "}
                <span className="opacity-60">{counts[status]}</span>
              </span>
            </button>
          ))}
        </div>

        <div className="relative min-w-[150px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-content-muted" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search"
            aria-label="Search tasks"
            className="w-full rounded-xl border border-cream-warm bg-white/70 py-2 pl-9 pr-3 text-xs text-content-dark placeholder:text-content-muted/60 focus:border-olive focus:outline-none focus:ring-2 focus:ring-olive-sage/60"
          />
        </div>

        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          aria-label="Filter by priority"
          className={cn(
            "rounded-xl border border-cream-warm bg-white/70 px-2 py-2 text-xs font-medium text-content-dark focus:outline-none focus:ring-2 focus:ring-olive-sage/60",
            filterPriority !== "all" && "border-olive-sage text-olive-deep"
          )}
        >
          <option value="all">Priority</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <button
          onClick={() => setSortBy(sortBy === "date" ? "priority" : "date")}
          title={`Sorting by ${sortBy === "date" ? "due date" : "priority"} — click to switch`}
          aria-label={`Sort by ${sortBy === "date" ? "due date" : "priority"}`}
          className="flex items-center gap-1 rounded-xl border border-cream-warm bg-white/70 px-2 py-2 text-xs font-semibold text-content-muted transition-colors hover:text-content-dark"
        >
          <ArrowUpDown className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{sortBy === "date" ? "Due" : "Priority"}</span>
        </button>
      </div>

      {/* Task list */}
      {loading ? (
        <div className="space-y-1.5">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-xl border border-cream-warm/60 bg-white/40 px-3 py-3"
            >
              <div className="h-5 w-5 shrink-0 animate-pulse rounded-full bg-cream-warm" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 w-1/3 animate-pulse rounded bg-cream-warm" />
                <div className="h-2.5 w-1/5 animate-pulse rounded bg-cream-warm/60" />
              </div>
            </div>
          ))}
        </div>
      ) : sortedTasks.length > 0 ? (
        <ul className="space-y-1">
          <AnimatePresence mode="popLayout" initial={false}>
            {sortedTasks.map((task, index) => {
              const isDone = task.status === "completed";
              const overdue =
                !isDone &&
                !!task.dueDate &&
                new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));

              return (
                <motion.li
                  key={task._id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{
                    duration: 0.2,
                    delay: Math.min(index, 6) * 0.025,
                    layout: { duration: 0.22, delay: 0 },
                  }}
                >
                  <div
                    className={cn(
                      "group flex items-center gap-2.5 rounded-xl border border-cream-warm/70 px-3 py-2 transition-colors",
                      isDone
                        ? "bg-cream-soft/60"
                        : "bg-white/70 hover:border-olive-sage/50 hover:bg-white"
                    )}
                  >
                    <button
                      onClick={() => toggleTaskStatus(task)}
                      aria-label={isDone ? "Mark as pending" : "Mark as complete"}
                      className="relative flex h-5 w-5 shrink-0 items-center justify-center"
                    >
                      <motion.span
                        whileTap={{ scale: 0.85 }}
                        className={cn(
                          "flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors",
                          isDone
                            ? "border-olive-deep bg-olive-deep"
                            : "border-content-subtle/50 group-hover:border-olive"
                        )}
                      >
                        <AnimatePresence initial={false}>
                          {isDone && (
                            <motion.span
                              initial={{ scale: 0, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0, opacity: 0 }}
                              transition={{ type: "spring", stiffness: 500, damping: 24 }}
                            >
                              <Check className="h-3 w-3 text-cream-ivory" strokeWidth={3.5} />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.span>
                    </button>

                    <span
                      aria-hidden
                      className={cn(
                        "h-6 w-[3px] shrink-0 rounded-full transition-colors",
                        isDone ? "bg-cream-warm" : PRIORITY_ACCENT[task.priority]
                      )}
                    />

                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "truncate text-sm font-semibold",
                          isDone ? "text-content-muted line-through" : "text-content-dark"
                        )}
                      >
                        {task.title}
                      </p>
                      {(task.description || task.dueDate || task.priority === "urgent" || task.priority === "high") && (
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-content-muted">
                          {task.description && (
                            <span className="hidden min-w-0 max-w-[240px] truncate sm:inline">
                              {task.description}
                            </span>
                          )}
                          {task.dueDate && (
                            <span
                              className={cn(
                                "inline-flex shrink-0 items-center gap-1",
                                overdue && "font-semibold text-red-600"
                              )}
                            >
                              <Calendar className="h-3 w-3" />
                              {formatDue(task.dueDate)}
                            </span>
                          )}
                          {(task.priority === "urgent" || task.priority === "high") && (
                            <span
                              className={cn(
                                "shrink-0 text-[10px] font-bold uppercase tracking-wide",
                                task.priority === "urgent" ? "text-red-600" : "text-amber-700"
                              )}
                            >
                              {task.priority}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-0.5 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                      <button
                        onClick={() => openEditModal(task)}
                        aria-label="Edit task"
                        className="rounded-lg p-1.5 text-content-muted transition-colors hover:bg-cream-warm/70 hover:text-content-dark"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => deleteTask(task._id)}
                        aria-label="Delete task"
                        className="rounded-lg p-1.5 text-content-muted transition-colors hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-dashed border-cream-warm bg-white/40 px-6 py-10 text-center"
        >
          <CheckSquare className="mx-auto mb-2 h-8 w-8 text-olive-sage/70" />
          <h3 className="text-sm font-bold text-content-dark">
            {hasActiveFilters ? "Nothing matches" : "Your list is clear"}
          </h3>
          <p className="mx-auto mt-1 max-w-xs text-xs text-content-muted">
            {hasActiveFilters
              ? "Try a different search or clear your filters."
              : "Add your first task and start checking things off."}
          </p>
          <div className="mt-4 flex justify-center gap-2">
            {hasActiveFilters ? (
              <Button onClick={clearFilters} size="sm" variant="outline">
                Clear filters
              </Button>
            ) : (
              <Button onClick={openCreateModal} size="sm" variant="outline" className="gap-1.5">
                <Plus className="h-3.5 w-3.5" /> Add task
              </Button>
            )}
          </div>
        </motion.div>
      )}

      {/* Create / edit modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTask ? "Edit task" : "New task"}
        description="Keep it specific and small enough to finish today."
      >
        <form onSubmit={handleSaveTask} className="space-y-4">
          <Input
            label="Title"
            placeholder="e.g. Read 10 pages"
            value={modalTitle}
            onChange={(e) => setModalTitle(e.target.value)}
            required
            autoFocus
          />

          <Textarea
            label="Notes (optional)"
            placeholder="Details, links, or context..."
            value={modalDesc}
            onChange={(e) => setModalDesc(e.target.value)}
            rows={3}
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-content-dark">
                Priority
              </label>
              <select
                value={modalPriority}
                onChange={(e) => setModalPriority(e.target.value as Priority)}
                className="w-full rounded-xl border border-cream-warm bg-white/70 px-3.5 py-2.5 text-xs font-medium text-content-dark focus:outline-none focus:ring-2 focus:ring-olive-sage/60"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-content-dark">
                Due date (optional)
              </label>
              <input
                type="date"
                value={modalDueDate}
                onChange={(e) => setModalDueDate(e.target.value)}
                className="w-full rounded-xl border border-cream-warm bg-white/70 px-3.5 py-2.5 text-xs font-medium text-content-dark focus:outline-none focus:ring-2 focus:ring-olive-sage/60"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-cream-warm pt-4">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting}>
              {editingTask ? "Save changes" : "Create task"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
