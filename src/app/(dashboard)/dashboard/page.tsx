"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  CheckSquare,
  Flame,
  Smile,
  Trophy,
  ArrowRight,
  Plus,
  Calendar,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { DailyQuote } from "@/components/dashboard/DailyQuote";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { StreakProgressRing } from "@/components/dashboard/StreakProgressRing";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { WeeklyActivityChart } from "@/components/dashboard/WeeklyActivityChart";
import { IDashboardData, ITask, IHabit } from "@/types";

export default function DashboardPage() {
  const [data, setData] = useState<IDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const res = await fetch("/api/analytics/dashboard");
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  const totalTasks = data?.tasksSummary?.total || 0;
  const completedTasks = data?.tasksSummary?.completed || 0;
  const taskPercent = data?.tasksSummary?.completionPercentage || 0;

  const totalHabits = data?.habitsSummary?.total || 0;
  const completedHabits = data?.habitsSummary?.completedToday || 0;
  const habitPercent = data?.habitsSummary?.completionPercentage || 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Welcome & Quote Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col justify-between">
          <DailyQuote quote={data?.quote} />
        </div>

        {/* Daily Completion Progress Ring */}
        <Card variant="glass" className="flex flex-col items-center justify-center p-6 text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-content-muted mb-3">
            Today&apos;s Rhythm
          </span>
          <StreakProgressRing
            percentage={totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0}
            label="Tasks Done"
          />
          <p className="text-xs text-content-muted mt-3">
            {completedTasks} of {totalTasks} daily actions completed
          </p>
        </Card>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Daily Tasks"
          value={`${completedTasks}/${totalTasks}`}
          subtitle={`${taskPercent}% finished today`}
          icon={<CheckSquare className="w-5 h-5" />}
        />
        <MetricCard
          title="Habits Checked"
          value={`${completedHabits}/${totalHabits}`}
          subtitle={`${habitPercent}% consistency`}
          icon={<Flame className="w-5 h-5 text-amber-600" />}
        />
        <MetricCard
          title="Current Streak"
          value={`${data?.user?.streakCount || 0} Days`}
          subtitle="Keep your momentum going"
          icon={<Sparkles className="w-5 h-5 text-olive" />}
        />
        <MetricCard
          title="Total Points"
          value={`${data?.user?.points || 0} pts`}
          subtitle="Reward milestones earned"
          icon={<Trophy className="w-5 h-5 text-amber-500" />}
        />
      </div>

      {/* Quick Actions */}
      <QuickActions />

      {/* Split Section: Today's Tasks & Today's Habits */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Tasks */}
        <Card variant="glass" className="p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-olive-deep" />
              <h3 className="text-base font-bold text-content-dark">Today&apos;s Focus</h3>
            </div>
            <Link
              href="/tasks"
              className="text-xs font-semibold text-olive hover:underline flex items-center gap-1"
            >
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="flex-1 space-y-2.5">
            {data?.tasksSummary?.pendingTasks && data.tasksSummary.pendingTasks.length > 0 ? (
              data.tasksSummary.pendingTasks.slice(0, 4).map((task) => (
                <div
                  key={task._id}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/70 border border-cream-warm"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-olive-sage" />
                    <div>
                      <p className="text-sm font-semibold text-content-dark">{task.title}</p>
                      {task.dueDate && (
                        <p className="text-[11px] text-content-muted">
                          Due: {new Date(task.dueDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                  <Badge variant={task.priority === "urgent" ? "red" : task.priority === "high" ? "amber" : "sage"} size="sm">
                    {task.priority}
                  </Badge>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-content-muted">
                <p className="text-sm">No pending tasks for today!</p>
                <Link href="/tasks" className="mt-2 inline-block">
                  <Button variant="outline" size="sm">
                    <Plus className="w-3.5 h-3.5" /> Add Task
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </Card>

        {/* Today's Habits */}
        <Card variant="glass" className="p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-600" />
              <h3 className="text-base font-bold text-content-dark">Active Habits</h3>
            </div>
            <Link
              href="/habits"
              className="text-xs font-semibold text-olive hover:underline flex items-center gap-1"
            >
              Manage <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="flex-1 space-y-2.5">
            {data?.habitsSummary?.habits && data.habitsSummary.habits.length > 0 ? (
              data.habitsSummary.habits.slice(0, 4).map((habit) => (
                <div
                  key={habit._id}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/70 border border-cream-warm"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold ${
                        habit.isCompletedToday
                          ? "bg-olive text-cream-ivory"
                          : "bg-cream-warm text-content-muted"
                      }`}
                    >
                      {habit.isCompletedToday ? "✓" : "○"}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-content-dark">{habit.title}</p>
                      <p className="text-[11px] text-content-muted">{habit.category}</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-amber-700">
                    🔥 {habit.streak}d streak
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-content-muted">
                <p className="text-sm">No habits established yet.</p>
                <Link href="/habits" className="mt-2 inline-block">
                  <Button variant="outline" size="sm">
                    <Plus className="w-3.5 h-3.5" /> Start Habit
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Daily Challenge & Weekly Activity Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Challenge Card */}
        <Card variant="glass" className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <Badge variant="amber" size="sm">
                Daily Challenge
              </Badge>
              <span className="text-xs font-bold text-olive">
                +{data?.dailyChallenge?.points || 25} pts
              </span>
            </div>
            <h4 className="text-base font-bold text-content-dark">
              {data?.dailyChallenge?.title || "Digital Detox Walk"}
            </h4>
            <p className="text-xs text-content-muted mt-2 leading-relaxed">
              {data?.dailyChallenge?.description ||
                "Take a 15-minute mindful walk outdoors without looking at any screen or phone."}
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-cream-warm flex items-center justify-between">
            <span className="text-xs text-content-muted font-medium">Category: Wellness</span>
            <Link href="/challenges">
              <Button size="sm" variant="primary">
                View Challenge
              </Button>
            </Link>
          </div>
        </Card>

        {/* Weekly Activity Chart */}
        <div className="lg:col-span-2">
          <WeeklyActivityChart data={data?.weeklyActivity} />
        </div>
      </div>
    </div>
  );
}
