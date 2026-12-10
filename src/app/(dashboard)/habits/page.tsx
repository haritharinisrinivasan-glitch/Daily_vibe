"use client";

import React, { useState, useEffect } from "react";
import {
  Flame,
  Plus,
  Check,
  Calendar,
  Trash2,
  Edit2,
  Target,
  Sparkles,
  BookOpen,
  Droplet,
  Dumbbell,
  Heart,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { celebrate, announceAchievements } from "@/lib/celebrate";
import { IHabit, HabitFrequency } from "@/types";

const suggestedHabits = [
  { title: "Morning Meditation", category: "Mindfulness", icon: Heart },
  { title: "Read 20 Pages", category: "Learning", icon: BookOpen },
  { title: "Hydrate (2 Liters)", category: "Wellness", icon: Droplet },
  { title: "Daily Movement / Workout", category: "Fitness", icon: Dumbbell },
];

const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function HabitsPage() {
  const { success, error, toast } = useToast();
  const [habits, setHabits] = useState<IHabit[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<IHabit | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Wellness");
  const [frequency, setFrequency] = useState<HabitFrequency>("daily");
  const [weeklyDays, setWeeklyDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchHabits();
  }, []);

  const fetchHabits = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/habits");
      if (res.ok) {
        const data = await res.json();
        setHabits(data.habits || []);
      }
    } catch (err) {
      console.error("Failed to load habits", err);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = (prefillTitle?: string, prefillCat?: string) => {
    setEditingHabit(null);
    setTitle(prefillTitle || "");
    setCategory(prefillCat || "Wellness");
    setFrequency("daily");
    setWeeklyDays([0, 1, 2, 3, 4, 5, 6]);
    setIsModalOpen(true);
  };

  const openEditModal = (h: IHabit) => {
    setEditingHabit(h);
    setTitle(h.title);
    setCategory(h.category);
    setFrequency(h.frequency);
    setWeeklyDays(h.weeklyDays || [0, 1, 2, 3, 4, 5, 6]);
    setIsModalOpen(true);
  };

  const toggleDaySelection = (dayIdx: number) => {
    setWeeklyDays((prev) =>
      prev.includes(dayIdx) ? prev.filter((d) => d !== dayIdx) : [...prev, dayIdx]
    );
  };

  const handleSaveHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      error("Title required", "Please enter a habit title.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title,
        category,
        frequency,
        weeklyDays: frequency === "daily" ? [0, 1, 2, 3, 4, 5, 6] : weeklyDays,
      };

      if (editingHabit) {
        const res = await fetch(`/api/habits/${editingHabit._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to update habit");
        const updated = await res.json();
        setHabits((prev) =>
          prev.map((h) => (h._id === editingHabit._id ? updated.habit : h))
        );
        success("Habit Updated");
      } else {
        const res = await fetch("/api/habits", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to create habit");
        const created = await res.json();
        setHabits((prev) => [created.habit, ...prev]);
        success("Habit Created", "New habit added to your daily cadence.");
      }
      setIsModalOpen(false);
    } catch (err: any) {
      error("Error", err.message || "Could not save habit.");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleHabitCompletion = async (habit: IHabit) => {
    try {
      const todayStr = new Date().toISOString().split("T")[0];
      const res = await fetch(`/api/habits/${habit._id}/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dateString: todayStr }),
      });

      if (!res.ok) throw new Error("Failed to toggle completion");
      const data = await res.json();

      setHabits((prev) =>
        prev.map((h) =>
          h._id === habit._id
            ? {
                ...h,
                isCompletedToday: data.isCompleted,
                streak: data.streak,
                bestStreak: data.bestStreak,
              }
            : h
        )
      );

      if (data.isCompleted) {
        celebrate("small");
        success("Habit Logged! (+15 pts)", `Great job! Current streak: ${data.streak} days`);
      } else {
        success("Habit Reset", "Habit check-in removed for today.");
      }

      announceAchievements(data.unlockedAchievements, toast);
    } catch (err: any) {
      error("Error", "Could not toggle habit.");
    }
  };

  const deleteHabit = async (id: string) => {
    if (!confirm("Are you sure you want to delete this habit and its history?")) return;
    try {
      setHabits((prev) => prev.filter((h) => h._id !== id));
      const res = await fetch(`/api/habits/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete habit");
      success("Habit Removed");
    } catch (err) {
      error("Error", "Could not delete habit.");
      fetchHabits();
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-content-dark tracking-tight">
            Habit Tracker
          </h1>
          <p className="text-xs text-content-muted mt-1">
            Build enduring daily rituals, maintain your streaks, and foster positive growth
          </p>
        </div>
        <Button onClick={() => openCreateModal()} className="gap-2 shadow-sm">
          <Plus className="w-4 h-4" /> Create Habit
        </Button>
      </div>

      {/* Suggested Habits Quick Add */}
      <div className="space-y-2">
        <span className="text-xs font-bold text-content-muted uppercase tracking-wider block">
          Quick Inspirations
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {suggestedHabits.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                onClick={() => openCreateModal(item.title, item.category)}
                className="flex items-center gap-2.5 p-3 rounded-2xl bg-white/70 hover:bg-white border border-cream-warm hover:border-olive-sage/50 text-left transition-all shadow-subtle group"
              >
                <div className="p-2 rounded-xl bg-olive-sage/20 text-olive-deep group-hover:scale-110 transition-transform">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-content-dark truncate">{item.title}</p>
                  <p className="text-[10px] text-content-muted">{item.category}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Habits List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-content-dark">Your Daily Rituals</h2>
          <span className="text-xs text-content-muted">
            {habits.filter((h) => h.isCompletedToday).length} of {habits.length} finished today
          </span>
        </div>

        {loading ? (
          <div className="text-center py-16 text-content-muted text-sm">
            Loading your habits...
          </div>
        ) : habits.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {habits.map((h) => {
              const isDone = !!h.isCompletedToday;
              return (
                <Card
                  key={h._id}
                  variant="glass"
                  className={`p-5 flex flex-col justify-between transition-all duration-200 ${
                    isDone ? "bg-cream-soft/80 border-olive-sage/60" : "bg-white/80"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => toggleHabitCompletion(h)}
                        className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-200 ${
                          isDone
                            ? "bg-olive text-cream-ivory shadow-md scale-105"
                            : "bg-cream-warm hover:bg-olive-sage/40 text-content-muted"
                        }`}
                        aria-label={isDone ? "Mark incomplete" : "Mark complete"}
                      >
                        {isDone ? (
                          <Check className="w-5 h-5 stroke-[3]" />
                        ) : (
                          <Flame className="w-5 h-5" />
                        )}
                      </button>

                      <div>
                        <h3 className="text-base font-bold text-content-dark">
                          {h.title}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="sage" size="sm">
                            {h.category}
                          </Badge>
                          <span className="text-[11px] text-content-muted">
                            {h.frequency === "daily" ? "Every Day" : "Custom Schedule"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(h)}
                        className="p-1.5 rounded-lg text-content-muted hover:text-content-dark hover:bg-cream-warm"
                        aria-label="Edit habit"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteHabit(h._id)}
                        className="p-1.5 rounded-lg text-content-muted hover:text-red-600 hover:bg-red-50"
                        aria-label="Delete habit"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Streak & Milestone Footer */}
                  <div className="mt-5 pt-3 border-t border-cream-warm flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700">
                      <Flame className="w-4 h-4 fill-amber-500 text-amber-600" />
                      <span>{h.streak || 0} day streak</span>
                    </div>
                    <span className="text-[11px] text-content-muted font-medium">
                      Best: {h.bestStreak || h.streak || 0} days
                    </span>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card variant="glass" className="text-center py-16">
            <Flame className="w-10 h-10 text-olive-sage mx-auto mb-2 opacity-60" />
            <h3 className="text-sm font-bold text-content-dark">No habits configured</h3>
            <p className="text-xs text-content-muted mt-1">
              Choose an inspiration above or click below to build your first healthy habit.
            </p>
            <Button onClick={() => openCreateModal()} size="sm" variant="outline" className="mt-4">
              <Plus className="w-3.5 h-3.5" /> Create Habit
            </Button>
          </Card>
        )}
      </div>

      {/* Habit Create / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingHabit ? "Edit Habit" : "Create New Habit"}
        description="Consistency turns small daily actions into transformative habits."
      >
        <form onSubmit={handleSaveHabit} className="space-y-4">
          <Input
            label="Habit Name"
            placeholder="e.g., Read 20 pages, 10 min yoga, Drink green tea"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div>
            <label className="text-xs font-semibold text-content-dark tracking-wide block mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full text-xs font-medium rounded-xl bg-white/70 border border-cream-warm px-3.5 py-2.5 text-content-dark focus:outline-none focus:ring-2 focus:ring-olive-sage/60"
            >
              <option value="Wellness">Wellness</option>
              <option value="Mindfulness">Mindfulness</option>
              <option value="Fitness">Fitness</option>
              <option value="Learning">Learning</option>
              <option value="Productivity">Productivity</option>
              <option value="Personal Development">Personal Development</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-content-dark tracking-wide block mb-1.5">
              Frequency
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFrequency("daily")}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                  frequency === "daily"
                    ? "bg-olive-deep text-cream-ivory border-olive-deep shadow-sm"
                    : "bg-white/60 border-cream-warm text-content-dark hover:bg-white"
                }`}
              >
                Every Day
              </button>
              <button
                type="button"
                onClick={() => setFrequency("weekly_custom")}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                  frequency === "weekly_custom"
                    ? "bg-olive-deep text-cream-ivory border-olive-deep shadow-sm"
                    : "bg-white/60 border-cream-warm text-content-dark hover:bg-white"
                }`}
              >
                Selected Days
              </button>
            </div>
          </div>

          {frequency === "weekly_custom" && (
            <div>
              <label className="text-xs font-semibold text-content-dark tracking-wide block mb-1.5">
                Target Days
              </label>
              <div className="flex gap-2">
                {daysOfWeek.map((day, idx) => {
                  const isSelected = weeklyDays.includes(idx);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDaySelection(idx)}
                      className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-all ${
                        isSelected
                          ? "bg-olive text-cream-ivory border-olive"
                          : "bg-white/60 border-cream-warm text-content-muted"
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-cream-warm">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting}>
              {editingHabit ? "Update Habit" : "Save Habit"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
