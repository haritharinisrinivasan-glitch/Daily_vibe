"use client";

import React, { useState, useEffect } from "react";
import {
  Smile,
  Sun,
  Cloud,
  Zap,
  Coffee,
  AlertTriangle,
  Frown,
  Calendar,
  Plus,
  Trash2,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { IMood, MoodCategory } from "@/types";

const moodConfig: Record<
  MoodCategory,
  { label: string; icon: any; color: string; bg: string; desc: string }
> = {
  happy: {
    label: "Happy",
    icon: Sun,
    color: "text-amber-600",
    bg: "bg-amber-100 border-amber-300",
    desc: "Upbeat, grateful, energized",
  },
  calm: {
    label: "Calm",
    icon: Smile,
    color: "text-olive-deep",
    bg: "bg-olive-sage/30 border-olive-sage",
    desc: "Centered, peaceful, mindful",
  },
  excited: {
    label: "Excited",
    icon: Zap,
    color: "text-orange-600",
    bg: "bg-orange-100 border-orange-300",
    desc: "Motivated, eager, buzzing",
  },
  tired: {
    label: "Tired",
    icon: Coffee,
    color: "text-stone-600",
    bg: "bg-stone-200 border-stone-300",
    desc: "Low battery, needs recharge",
  },
  stressed: {
    label: "Stressed",
    icon: AlertTriangle,
    color: "text-rose-600",
    bg: "bg-rose-100 border-rose-300",
    desc: "Overwhelmed, tight, pressured",
  },
  sad: {
    label: "Sad",
    icon: Frown,
    color: "text-sky-700",
    bg: "bg-sky-100 border-sky-300",
    desc: "Reflective, downcast, tender",
  },
};

const suggestedTags = [
  "Gratitude",
  "Productive",
  "Family",
  "Nature",
  "Workout",
  "Rest",
  "Learning",
  "Creativity",
];

export default function MoodPage() {
  const { success, error } = useToast();
  const [moodLogs, setMoodLogs] = useState<IMood[]>([]);
  const [loading, setLoading] = useState(true);

  // Today's Form State
  const [selectedMood, setSelectedMood] = useState<MoodCategory>("calm");
  const [intensity, setIntensity] = useState<number>(3);
  const [note, setNote] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [todayMood, setTodayMood] = useState<IMood | null>(null);

  useEffect(() => {
    fetchMoodHistory();
  }, []);

  const fetchMoodHistory = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/mood");
      if (res.ok) {
        const data = await res.json();
        setMoodLogs(data.moods || []);
        
        // Check if there is an entry for today
        const todayStr = new Date().toISOString().split("T")[0];
        const existing = (data.moods || []).find((m: IMood) => m.dateString === todayStr);
        if (existing) {
          setTodayMood(existing);
          setSelectedMood(existing.category);
          setIntensity(existing.intensity);
          setNote(existing.note || "");
          setSelectedTags(existing.tags || []);
        }
      }
    } catch (err) {
      console.error("Failed to load mood logs", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleLogMood = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const todayStr = new Date().toISOString().split("T")[0];

    try {
      const payload = {
        dateString: todayStr,
        category: selectedMood,
        intensity,
        note,
        tags: selectedTags,
      };

      const res = await fetch("/api/mood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save mood");
      }

      const saved = await res.json();
      setTodayMood(saved.mood);
      setMoodLogs((prev) => [
        saved.mood,
        ...prev.filter((m) => m.dateString !== todayStr),
      ]);
      success("Mood Recorded", "Thank you for checking in with yourself today.");
    } catch (err: any) {
      error("Error", err.message || "Could not log mood.");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteMoodEntry = async (id: string) => {
    if (!confirm("Are you sure you want to delete this mood check-in?")) return;
    try {
      setMoodLogs((prev) => prev.filter((m) => m._id !== id));
      if (todayMood?._id === id) {
        setTodayMood(null);
      }
      const res = await fetch(`/api/mood?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete entry");
      success("Mood Entry Removed");
    } catch (err) {
      error("Error", "Could not delete mood record.");
      fetchMoodHistory();
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-content-dark tracking-tight">
          Mood Tracker
        </h1>
        <p className="text-xs text-content-muted mt-1">
          A non-judgmental space to observe your emotional rhythm and honor how you feel
        </p>
      </div>

      {/* Main Check-in Form */}
      <Card variant="glass" className="p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-olive" />
            <h2 className="text-lg font-bold text-content-dark">
              {todayMood ? "Update Today's Check-in" : "How are you feeling today?"}
            </h2>
          </div>
          <span className="text-xs font-semibold text-content-muted">
            {new Date().toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
            })}
          </span>
        </div>

        <form onSubmit={handleLogMood} className="space-y-6">
          {/* Mood Selector Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {(Object.keys(moodConfig) as MoodCategory[]).map((cat) => {
              const conf = moodConfig[cat];
              const Icon = conf.icon;
              const isSelected = selectedMood === cat;
              return (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setSelectedMood(cat)}
                  className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all duration-200 select-none ${
                    isSelected
                      ? `${conf.bg} ring-2 ring-olive-deep shadow-md scale-105`
                      : "bg-white/60 border-cream-warm hover:bg-white hover:border-olive-sage/50"
                  }`}
                >
                  <Icon className={`w-8 h-8 ${conf.color} mb-2`} />
                  <span className="text-sm font-bold text-content-dark">{conf.label}</span>
                  <span className="text-[10px] text-content-muted text-center mt-0.5">
                    {conf.desc}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Intensity Slider */}
          <div className="p-4 rounded-2xl bg-white/60 border border-cream-warm space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-content-dark">
                Intensity Level (1 = Gentle, 5 = Deeply felt)
              </label>
              <span className="text-xs font-bold text-olive-deep">{intensity} / 5</span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="w-full accent-olive h-2 bg-cream-warm rounded-lg cursor-pointer"
            />
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-content-dark block">
              What influenced this mood? (Optional tags)
            </label>
            <div className="flex flex-wrap gap-2">
              {suggestedTags.map((tag) => {
                const isTagged = selectedTags.includes(tag);
                return (
                  <button
                    type="button"
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`text-xs px-3 py-1.5 rounded-full font-medium transition-all ${
                      isTagged
                        ? "bg-olive-deep text-cream-ivory shadow-sm"
                        : "bg-cream-warm text-content-dark hover:bg-olive-sage/30"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reflection Note */}
          <Textarea
            label="Daily Reflection Note (Private)"
            placeholder="Write freely about what is on your mind today. No pressure, no judgment..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
          />

          <div className="flex justify-end pt-2">
            <Button type="submit" isLoading={submitting} className="gap-2">
              <Smile className="w-4 h-4" />
              {todayMood ? "Update Check-in" : "Record Check-in (+10 pts)"}
            </Button>
          </div>
        </form>
      </Card>

      {/* Mood History Timeline */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-content-dark">Recent Emotional History</h2>

        {loading ? (
          <div className="text-center py-12 text-content-muted text-sm">
            Loading your mood history...
          </div>
        ) : moodLogs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {moodLogs.map((log) => {
              const conf = moodConfig[log.category] || moodConfig.calm;
              const Icon = conf.icon;
              return (
                <Card
                  key={log._id}
                  variant="glass"
                  className="p-5 flex flex-col justify-between bg-white/70"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center ${conf.bg}`}
                        >
                          <Icon className={`w-5 h-5 ${conf.color}`} />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-content-dark">
                            {conf.label}
                          </h4>
                          <span className="text-[11px] text-content-muted">
                            Intensity: {log.intensity}/5
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-content-muted">
                          {log.dateString}
                        </span>
                        <button
                          onClick={() => deleteMoodEntry(log._id)}
                          className="p-1 text-content-muted hover:text-red-600 transition-colors"
                          aria-label="Delete entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {log.note && (
                      <p className="text-xs text-content-dark italic bg-cream-warm/40 p-2.5 rounded-xl border border-cream-warm">
                        &ldquo;{log.note}&rdquo;
                      </p>
                    )}

                    {log.tags && log.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {log.tags.map((t) => (
                          <Badge key={t} variant="sage" size="sm">
                            {t}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card variant="glass" className="text-center py-12">
            <Smile className="w-8 h-8 text-olive-sage mx-auto mb-2 opacity-60" />
            <p className="text-xs text-content-muted">
              No mood check-ins recorded yet. Record today&apos;s vibe to start your timeline.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
