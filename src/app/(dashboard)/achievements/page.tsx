"use client";

import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import {
  Award,
  Trophy,
  Flame,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Smile,
  Lock,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { IAchievement } from "@/types";

const defaultAchievements: IAchievement[] = [
  {
    _id: "1",
    code: "FIRST_TASK",
    title: "First Step",
    description: "Mark your first daily task complete",
    icon: "CheckCircle2",
    category: "tasks",
    requirementThreshold: 1,
    points: 20,
    progress: 1,
    unlockedAt: "2026-11-20T10:00:00Z",
  },
  {
    _id: "2",
    code: "TASK_MASTER_10",
    title: "Master of Action",
    description: "Complete 10 total daily tasks",
    icon: "CheckCircle2",
    category: "tasks",
    requirementThreshold: 10,
    points: 50,
    progress: 8,
  },
  {
    _id: "3",
    code: "STREAK_3",
    title: "Spark Ignited",
    description: "Maintain any habit streak for 3 continuous days",
    icon: "Flame",
    category: "habits",
    requirementThreshold: 3,
    points: 30,
    progress: 3,
    unlockedAt: "2026-11-19T08:00:00Z",
  },
  {
    _id: "4",
    code: "STREAK_7",
    title: "Unshakable Routine",
    description: "Reach a 7-day habit streak",
    icon: "Flame",
    category: "habits",
    requirementThreshold: 7,
    points: 100,
    progress: 5,
  },
  {
    _id: "5",
    code: "FIRST_JOURNAL",
    title: "Mindful Words",
    description: "Write your first entry in your personal journal",
    icon: "BookOpen",
    category: "journal",
    requirementThreshold: 1,
    points: 25,
    progress: 1,
    unlockedAt: "2026-11-21T09:00:00Z",
  },
  {
    _id: "6",
    code: "MOOD_WEEK",
    title: "Emotional Clarity",
    description: "Log your mood on 7 different days",
    icon: "Smile",
    category: "mood",
    requirementThreshold: 7,
    points: 75,
    progress: 4,
  },
  {
    _id: "7",
    code: "CHALLENGE_CHAMPION",
    title: "Explorer Spirit",
    description: "Conquer 5 curated daily challenges",
    icon: "Trophy",
    category: "challenges",
    requirementThreshold: 5,
    points: 80,
    progress: 2,
  },
];

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<IAchievement[]>(defaultAchievements);
  const [userPoints, setUserPoints] = useState(175);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAchievements();
  }, []);

  const fetchAchievements = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/achievements");
      if (res.ok) {
        const data = await res.json();
        if (data.achievements && data.achievements.length > 0) {
          setAchievements(data.achievements);
          setUserPoints(data.totalPoints || 0);
        }
      }
    } catch (err) {
      console.error("Failed to load achievements", err);
    } finally {
      setLoading(false);
    }
  };

  const triggerCelebration = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#34452E", "#65764B", "#9BA887", "#E8E7D8"],
    });
  };

  const unlockedCount = achievements.filter((a) => a.unlockedAt).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-content-dark tracking-tight">
            Achievements &amp; Milestones
          </h1>
          <p className="text-xs text-content-muted mt-1">
            Celebrate every milestone on your path toward mindful living and consistent growth
          </p>
        </div>

        {/* Total Points Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-olive-deep text-cream-ivory shadow-md">
            <Trophy className="w-5 h-5 text-cream-warm" />
            <div>
              <span className="text-[10px] uppercase font-bold text-cream-warm/80 block">
                Total Score
              </span>
              <span className="text-base font-extrabold">{userPoints} pts</span>
            </div>
          </div>
          <Button onClick={triggerCelebration} variant="outline" size="sm" className="gap-1.5">
            <Sparkles className="w-4 h-4 text-olive" /> Celebrate
          </Button>
        </div>
      </div>

      {/* Progress Status Bar */}
      <Card variant="glass" className="p-6">
        <div className="flex justify-between items-center mb-2 text-xs font-bold text-content-dark">
          <span>Overall Milestone Completion</span>
          <span>
            {unlockedCount} / {achievements.length} Unlocked
          </span>
        </div>
        <div className="w-full bg-cream-warm rounded-full h-3 overflow-hidden">
          <div
            className="bg-olive h-full rounded-full transition-all duration-500"
            style={{ width: `${(unlockedCount / achievements.length) * 100}%` }}
          />
        </div>
      </Card>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {achievements.map((ach) => {
          const isUnlocked = !!ach.unlockedAt;
          const currentProgress = ach.progress || (isUnlocked ? ach.requirementThreshold : 0);
          const percent = Math.min(
            Math.round((currentProgress / ach.requirementThreshold) * 100),
            100
          );

          return (
            <Card
              key={ach._id}
              variant="glass"
              className={`p-6 flex flex-col justify-between transition-all duration-200 ${
                isUnlocked
                  ? "bg-white/80 border-olive-sage/60 shadow-glass"
                  : "bg-cream-soft/60 opacity-70"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                      isUnlocked
                        ? "bg-olive-deep text-cream-ivory shadow-sm"
                        : "bg-cream-warm text-content-muted"
                    }`}
                  >
                    {isUnlocked ? (
                      <Award className="w-6 h-6 text-cream-warm" />
                    ) : (
                      <Lock className="w-5 h-5" />
                    )}
                  </div>
                  <Badge variant={isUnlocked ? "sage" : "cream"} size="sm">
                    +{ach.points} pts
                  </Badge>
                </div>

                <h3 className="text-base font-bold text-content-dark">{ach.title}</h3>
                <p className="text-xs text-content-muted mt-1 leading-relaxed">
                  {ach.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-cream-warm">
                {isUnlocked ? (
                  <div className="flex items-center justify-between text-xs font-bold text-olive">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> Unlocked
                    </span>
                    <span className="text-[11px] text-content-muted">
                      {new Date(ach.unlockedAt!).toLocaleDateString()}
                    </span>
                  </div>
                ) : (
                  <div>
                    <div className="flex justify-between text-[11px] text-content-muted font-medium mb-1.5">
                      <span>Progress</span>
                      <span>
                        {currentProgress} / {ach.requirementThreshold}
                      </span>
                    </div>
                    <div className="w-full bg-cream-warm rounded-full h-1.5">
                      <div
                        className="bg-olive-sage h-full rounded-full transition-all"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
