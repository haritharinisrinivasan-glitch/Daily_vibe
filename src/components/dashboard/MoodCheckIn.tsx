"use client";

import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { celebrate, announceAchievements } from "@/lib/celebrate";
import { MoodCategory, IMood } from "@/types";
import { cn } from "@/lib/utils";

const MOODS: { category: MoodCategory; emoji: string; label: string }[] = [
  { category: "happy", emoji: "😄", label: "Happy" },
  { category: "calm", emoji: "😌", label: "Calm" },
  { category: "excited", emoji: "🤩", label: "Excited" },
  { category: "tired", emoji: "😴", label: "Tired" },
  { category: "stressed", emoji: "😖", label: "Stressed" },
  { category: "sad", emoji: "😔", label: "Sad" },
];

interface MoodCheckInProps {
  todayMood?: IMood | null;
  onLogged?: () => void;
}

/**
 * One-tap daily mood check-in. The full mood page stays for notes and tags;
 * this exists so the daily habit costs a single click.
 */
export function MoodCheckIn({ todayMood, onLogged }: MoodCheckInProps) {
  const [selected, setSelected] = useState<MoodCategory | null>(
    todayMood?.category ?? null
  );
  const [saving, setSaving] = useState<MoodCategory | null>(null);
  const { toast } = useToast();

  // Dashboard data arrives after mount, so sync the selection when it lands.
  useEffect(() => {
    setSelected(todayMood?.category ?? null);
  }, [todayMood?.category]);

  async function logMood(category: MoodCategory) {
    if (saving) return;
    setSaving(category);

    try {
      const dateString = new Date().toISOString().split("T")[0];
      const res = await fetch("/api/mood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dateString, category, intensity: 3 }),
      });

      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error || "Could not save your mood");
      }

      const wasNew = !selected;
      setSelected(category);
      const json = await res.json().catch(() => null);
      if (wasNew) celebrate("small");
      toast({
        title: wasNew ? "Mood logged" : "Mood updated",
        description: wasNew ? "+10 points" : undefined,
        type: "success",
      });
      announceAchievements(json?.unlockedAchievements, toast);
      onLogged?.();
    } catch (err: any) {
      toast({ title: err.message || "Could not save your mood", type: "error" });
    } finally {
      setSaving(null);
    }
  }

  return (
    <Card variant="glass" className="p-5">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div>
          <h3 className="text-sm font-bold text-content-dark">
            {selected ? "Today's mood" : "How's today feeling?"}
          </h3>
          <p className="text-[11px] text-content-muted">
            {selected ? "Tap another to change it." : "One tap. That's the whole check-in."}
          </p>
        </div>
        {selected && <span className="text-xs font-semibold text-olive">Logged ✓</span>}
      </div>

      <div className="grid grid-cols-6 gap-1.5">
        {MOODS.map((m) => {
          const active = selected === m.category;
          const busy = saving === m.category;
          return (
            <button
              key={m.category}
              type="button"
              onClick={() => logMood(m.category)}
              disabled={Boolean(saving)}
              aria-label={m.label}
              title={m.label}
              className={cn(
                "flex flex-col items-center gap-1 rounded-xl border py-2 transition",
                "hover:-translate-y-0.5 hover:shadow-sm disabled:opacity-60",
                active
                  ? "border-olive bg-olive-sage/25 shadow-sm"
                  : "border-cream-warm bg-white/70 hover:border-olive-sage/60"
              )}
            >
              <span className="text-lg leading-none">{busy ? "…" : m.emoji}</span>
              <span className="text-[10px] font-medium text-content-muted">{m.label}</span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
