"use client";

import React, { useState, useEffect } from "react";
import {
  Trophy,
  CheckCircle2,
  Clock,
  Sparkles,
  Compass,
  Award,
  BookOpen,
  Heart,
  Palette,
  Check,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { celebrate, announceAchievements } from "@/lib/celebrate";
import { IChallenge, ChallengeCategory } from "@/types";

const categoryIcons: Record<ChallengeCategory, any> = {
  wellness: Heart,
  productivity: Clock,
  learning: BookOpen,
  creativity: Palette,
  general: Compass,
};

export default function ChallengesPage() {
  const { success, error, toast } = useToast();
  const [challenges, setChallenges] = useState<IChallenge[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChallenges();
  }, []);

  const fetchChallenges = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/challenges");
      if (res.ok) {
        const data = await res.json();
        setChallenges(data.challenges || []);
      }
    } catch (err) {
      console.error("Failed to load challenges", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteChallenge = async (challenge: IChallenge) => {
    try {
      const res = await fetch(`/api/challenges/${challenge._id}/complete`, {
        method: "POST",
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to complete challenge");
      }

      const data = await res.json();
      setChallenges((prev) =>
        prev.map((c) =>
          c._id === challenge._id ? { ...c, isCompleted: true } : c
        )
      );

      celebrate("medium");
      success(
        "Challenge Completed! 🎉",
        `Earned +${challenge.points} points! Total points: ${data.totalPoints}`
      );

      announceAchievements(data.unlockedAchievements, toast);
    } catch (err: any) {
      error("Error", err.message || "Could not complete challenge.");
    }
  };

  const filteredChallenges =
    selectedCategory === "all"
      ? challenges
      : challenges.filter((c) => c.category === selectedCategory);

  const completedCount = challenges.filter((c) => c.isCompleted).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-content-dark tracking-tight">
            Daily Challenges
          </h1>
          <p className="text-xs text-content-muted mt-1">
            Gentle invitations to step into growth, creativity, mindfulness, and discovery
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-2xl glass-panel border border-cream-warm shadow-subtle">
          <Trophy className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-bold text-content-dark">
            {completedCount} Challenges Mastered
          </span>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {["all", "wellness", "learning", "productivity", "creativity", "general"].map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`text-xs px-3.5 py-1.5 rounded-full font-semibold transition-all capitalize ${
              selectedCategory === cat
                ? "bg-olive-deep text-cream-ivory shadow-sm"
                : "bg-white/70 text-content-dark border border-cream-warm hover:bg-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Challenge Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          <div className="col-span-full text-center py-16 text-content-muted text-sm">
            Curating challenges...
          </div>
        ) : filteredChallenges.length > 0 ? (
          filteredChallenges.map((c) => {
            const Icon = categoryIcons[c.category] || Compass;
            return (
              <Card
                key={c._id}
                variant="glass"
                className={`p-6 flex flex-col justify-between transition-all duration-200 ${
                  c.isCompleted ? "bg-cream-soft/80 border-olive-sage/60" : "bg-white/80"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-xl bg-olive-sage/20 text-olive-deep">
                      <Icon className="w-5 h-5" />
                    </div>
                    <Badge variant={c.isCompleted ? "sage" : "amber"} size="sm">
                      +{c.points} pts
                    </Badge>
                  </div>

                  <span className="text-[10px] font-bold uppercase tracking-wider text-content-muted">
                    {c.period} • {c.category}
                  </span>

                  <h3 className="text-base font-bold text-content-dark mt-1">
                    {c.title}
                  </h3>

                  <p className="text-xs text-content-muted mt-2 leading-relaxed">
                    {c.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-cream-warm">
                  {c.isCompleted ? (
                    <div className="flex items-center gap-1.5 text-xs font-bold text-olive">
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>Challenge Completed</span>
                    </div>
                  ) : (
                    <Button
                      onClick={() => handleCompleteChallenge(c)}
                      size="sm"
                      className="w-full gap-2"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Complete Challenge
                    </Button>
                  )}
                </div>
              </Card>
            );
          })
        ) : (
          <div className="col-span-full">
            <Card variant="glass" className="text-center py-16">
              <Compass className="w-10 h-10 text-olive-sage mx-auto mb-2 opacity-60" />
              <p className="text-xs text-content-muted">
                No challenges found in this category.
              </p>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
