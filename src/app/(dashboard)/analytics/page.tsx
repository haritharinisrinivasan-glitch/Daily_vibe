"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Flame,
  LockKeyhole,
  Minus,
  Smile,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AnimatedNumber } from "@/components/analytics/AnimatedNumber";
import { ConsistencyStrip } from "@/components/analytics/ConsistencyStrip";
import { cn } from "@/lib/utils";

type Range = "week" | "month";

interface TrendPoint {
  label: string;
  date: string;
  tasks: number;
  habits: number;
}

interface MoodSlice {
  name: string;
  count: number;
}

interface AnalyticsResponse {
  summary: {
    totalTasksCompleted: number;
    habitConsistencyPercentage: number;
    dominantMood: string;
    challengesCompleted: number;
  };
  productivityTrends: TrendPoint[];
  moodDistribution: MoodSlice[];
}

const MOOD_META: Record<string, { emoji: string; color: string }> = {
  happy: { emoji: "😊", color: "#E09F3E" },
  calm: { emoji: "😌", color: "#65764B" },
  excited: { emoji: "🤩", color: "#DD6B20" },
  tired: { emoji: "😴", color: "#718096" },
  stressed: { emoji: "😣", color: "#E53E3E" },
  sad: { emoji: "😔", color: "#3182CE" },
};

const MOOD_TIPS: Record<string, string> = {
  stressed: "Energy looks stretched — one small win today is plenty.",
  tired: "Low on fuel lately. Protect a slow evening tonight.",
  sad: "It has been a heavy stretch. Start with the kindest small task.",
  excited: "You are riding a wave — point it at your most important task.",
  happy: "Good energy in the log. Bank it with one meaningful task.",
  calm: "Steady is a strategy. Keep the same rhythm today.",
};

/** "2026-12-01" -> "Mon, Dec 1" */
function formatDayLabel(day: TrendPoint) {
  if (!day.date) return day.label;
  const parsed = new Date(`${day.date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return day.label;
  return parsed.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function describeDay(day: TrendPoint) {
  const total = day.tasks + day.habits;
  if (total === 0) return "A quiet day — nothing logged.";
  if (day.tasks > 0 && day.habits > 0) return "Balanced — tasks and habits both moved.";
  if (day.tasks > 0) return "Task-focused day.";
  return "Habit-first day.";
}

function ChartTooltip({ active, payload, label }: any) {  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-cream-warm bg-cream-ivory/95 px-3 py-2 shadow-glass backdrop-blur-sm">
      {label && (
        <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-content-muted">
          {label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((item: any, index: number) => {
          const name = item.name ?? item.payload?.name ?? "Value";
          const color =
            item.color || item.payload?.fill || item.stroke || "#65764B";
          return (
            <div
              key={`${name}-${index}`}
              className="flex items-center gap-2 text-[11px]"
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span className="capitalize text-content-muted">{name}</span>
              <span className="ml-3 font-bold tabular-nums text-content-dark">
                {item.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatTile({
  label,
  icon,
  accent,
  footer,
  delay = 0,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  accent: string;
  footer: string;
  delay?: number;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      transition={{
        opacity: { duration: 0.35, delay },
        y: { type: "spring", stiffness: 240, damping: 22, delay },
      }}
    >
      <Card variant="glass" hoverEffect className="group h-full p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-content-muted">
            {label}
          </span>
          <span
            className={cn(
              "rounded-lg p-1.5 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110",
              accent
            )}
          >
            {icon}
          </span>
        </div>
        <div className="mt-3 text-2xl font-extrabold tracking-tight text-content-dark">
          {children}
        </div>
        <p className="mt-1 text-[11px] text-content-muted">{footer}</p>
      </Card>
    </motion.div>
  );
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [authRequired, setAuthRequired] = useState(false);
  const [timeRange, setTimeRange] = useState<Range>("week");
  const [userName, setUserName] = useState("");
  const [greeting, setGreeting] = useState("Hello");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening");
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const [analyticsRes, profileRes] = await Promise.all([
          fetch(`/api/analytics?range=${timeRange}`),
          fetch("/api/profile"),
        ]);
        if (cancelled) return;

        if (analyticsRes.status === 401) {
          setAuthRequired(true);
          setAnalytics(null);
          return;
        }

        setAuthRequired(false);
        if (analyticsRes.ok) {
          setAnalytics(await analyticsRes.json());
        }
        if (profileRes.ok) {
          const profile = await profileRes.json();
          setUserName(profile?.user?.name || "");
        }
      } catch (err) {
        console.error("Failed to load analytics", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [timeRange]);

  const trend = useMemo(
    () => analytics?.productivityTrends ?? [],
    [analytics]
  );

  const selectedDay = useMemo(
    () => (selectedDate ? trend.find((day) => day.date === selectedDate) ?? null : null),
    [trend, selectedDate]
  );

  const toggleDay = (date: string) =>
    setSelectedDate((prev) => (prev === date ? null : date));

  const derived = useMemo(() => {
    const tasks = trend.reduce((sum, day) => sum + day.tasks, 0);
    const habits = trend.reduce((sum, day) => sum + day.habits, 0);
    const activeDays = trend.filter((day) => day.tasks + day.habits > 0).length;

    const best = trend.reduce<TrendPoint | null>((top, day) => {
      if (!top) return day;
      return day.tasks + day.habits > top.tasks + top.habits ? day : top;
    }, null);

    const half = Math.max(1, Math.floor(trend.length / 2));
    const earlier = trend
      .slice(0, half)
      .reduce((sum, day) => sum + day.tasks + day.habits, 0);
    const recent = trend
      .slice(half)
      .reduce((sum, day) => sum + day.tasks + day.habits, 0);

    const delta =
      earlier === 0
        ? recent > 0
          ? 100
          : 0
        : Math.round(((recent - earlier) / earlier) * 100);

    const totalActions = tasks + habits;

    return {
      tasks,
      habits,
      activeDays,
      best,
      delta,
      totalActions,
      perDay: trend.length ? totalActions / trend.length : 0,
    };
  }, [trend]);

  const moods = analytics?.moodDistribution ?? [];
  const sortedMoods = useMemo(
    () => [...moods].sort((a, b) => b.count - a.count),
    [moods]
  );
  const moodTotal = useMemo(
    () => moods.reduce((sum, mood) => sum + mood.count, 0),
    [moods]
  );
  const maxMoodCount = sortedMoods[0]?.count || 1;

  const dominantMood = analytics?.summary?.dominantMood ?? "";
  const moodMeta = MOOD_META[dominantMood] ?? { emoji: "🙂", color: "#65764B" };

  const rangeDays = timeRange === "month" ? 30 : 7;
  const rangeLabel = timeRange === "month" ? "Last 30 days" : "Last 7 days";
  const firstName = userName.trim().split(" ")[0];

  const insight = useMemo(() => {
    if (derived.totalActions === 0) {
      return {
        title: "Your story starts today",
        body: `Nothing logged in the last ${rangeDays} days yet. Finish one task, check a habit, or drop a mood — this page fills itself in.`,
      };
    }

    const bestSentence = derived.best
      ? `Your strongest day was ${derived.best.label} with ${
          derived.best.tasks + derived.best.habits
        } completed actions.`
      : "";
    const tip =
      MOOD_TIPS[dominantMood] ??
      "Keep the rhythm — small repeats beat big bursts.";

    return {
      title: `You showed up on ${derived.activeDays} of ${trend.length} days`,
      body: `${derived.totalActions} actions logged in this window. ${bestSentence} ${tip}`,
    };
  }, [derived, dominantMood, rangeDays, trend.length]);

  const deltaPositive = derived.delta > 0;
  const deltaFlat = derived.delta === 0;

  if (authRequired) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <Card variant="glass" className="p-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-olive-sage/20 text-olive-deep">
              <LockKeyhole className="h-5 w-5" />
            </div>
            <h1 className="text-lg font-extrabold text-content-dark">
              Your insights are personal
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-content-muted">
              Sign in to see how your tasks, habits, and moods move together —
              nothing here is shared with anyone else.
            </p>
            <div className="mt-6 flex justify-center gap-2">
              <Link href="/login">
                <Button size="sm">Sign in</Button>
              </Link>
              <Link href="/register">
                <Button size="sm" variant="outline">
                  Create account
                </Button>
              </Link>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + range switch */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-content-dark sm:text-2xl">
            Insights
          </h1>
          <p className="mt-0.5 text-xs text-content-muted">
            How your effort and mood are actually moving
          </p>
        </div>

        <div className="flex items-center gap-1 self-start rounded-xl border border-cream-warm bg-white/70 p-1 sm:self-auto">
          {(["week", "month"] as Range[]).map((range) => (
            <button
              key={range}
              onClick={() => {
                setTimeRange(range);
                setSelectedDate(null);
              }}
              className={cn(
                "relative rounded-lg px-3 py-1.5 text-[11px] font-bold transition-colors",
                timeRange === range
                  ? "text-cream-ivory"
                  : "text-content-muted hover:text-content-dark"
              )}
            >
              {timeRange === range && (
                <motion.span
                  layoutId="analytics-range-pill"
                  className="absolute inset-0 rounded-lg bg-olive-deep"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative z-10">
                {range === "week" ? "7 days" : "30 days"}
              </span>
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-6">
          <div className="h-28 animate-pulse rounded-2xl bg-olive-sage/20" />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-cream-warm bg-white/50"
              />
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="h-80 animate-pulse rounded-2xl border border-cream-warm bg-white/50 lg:col-span-2" />
            <div className="h-80 animate-pulse rounded-2xl border border-cream-warm bg-white/50" />
          </div>
        </div>
      ) : (
        <>
          {/* Human insight banner */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="relative overflow-hidden rounded-2xl bg-olive-deep p-5 text-cream-ivory shadow-glass sm:p-6"
          >
            <div className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 animate-float rounded-full bg-olive-sage/25 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-24 left-8 h-44 w-44 rounded-full bg-olive-light/10 blur-2xl" />

            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 shrink-0 rounded-xl bg-cream-ivory/10 p-2 ring-1 ring-cream-ivory/20">
                  <Sparkles className="h-4 w-4 text-olive-light" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-olive-light">
                    {greeting}
                    {firstName ? `, ${firstName}` : ""} · {rangeLabel}
                  </p>
                  <h2 className="mt-1 text-base font-bold sm:text-lg">
                    {insight.title}
                  </h2>
                  <p className="mt-1 max-w-xl text-xs leading-relaxed text-cream-ivory/70">
                    {insight.body}
                  </p>
                </div>
              </div>

              {derived.totalActions > 0 && (
                <div
                  title="Second half of this window compared with the first half"
                  className="flex shrink-0 items-center gap-3 self-start rounded-xl bg-cream-ivory/10 px-3.5 py-2.5 ring-1 ring-cream-ivory/15 sm:self-auto"
                >
                  <span
                    className={cn(
                      "flex items-center gap-0.5 text-sm font-extrabold",
                      deltaFlat
                        ? "text-cream-ivory/70"
                        : deltaPositive
                        ? "text-olive-light"
                        : "text-amber-200"
                    )}
                  >
                    {deltaFlat ? (
                      <Minus className="h-3.5 w-3.5" />
                    ) : deltaPositive ? (
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowDownRight className="h-3.5 w-3.5" />
                    )}
                    {Math.abs(derived.delta)}%
                  </span>
                  <span className="text-[10px] leading-tight text-cream-ivory/60">
                    vs. earlier
                    <br />
                    in this period
                  </span>
                </div>
              )}
            </div>
          </motion.div>

          {/* Stat tiles */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile
              label="Tasks completed"
              icon={<CheckCircle2 className="h-4 w-4" />}
              accent="bg-olive-sage/20 text-olive-deep"
              footer={`${derived.tasks} in the last ${rangeDays} days`}
              delay={0}
            >
              <AnimatedNumber
                value={analytics?.summary?.totalTasksCompleted ?? 0}
                className="tabular-nums"
              />
            </StatTile>

            <StatTile
              label="Habit adherence"
              icon={<Flame className="h-4 w-4" />}
              accent="bg-amber-100 text-amber-700"
              footer={`${derived.habits} check-ins logged`}
              delay={0.05}
            >
              <AnimatedNumber
                value={analytics?.summary?.habitConsistencyPercentage ?? 0}
                suffix="%"
                className="tabular-nums"
              />
            </StatTile>

            <StatTile
              label="Dominant mood"
              icon={<Smile className="h-4 w-4" />}
              accent="bg-cream-warm text-olive-deep"
              footer={`${moodTotal} mood logs all time`}
              delay={0.1}
            >
              <span className="flex items-center gap-1.5 capitalize">
                <span className="text-lg">{moodMeta.emoji}</span>
                {dominantMood || "—"}
              </span>
            </StatTile>

            <StatTile
              label="Challenges mastered"
              icon={<Trophy className="h-4 w-4" />}
              accent="bg-olive/10 text-olive"
              footer="Milestones unlocked"
              delay={0.15}
            >
              <AnimatedNumber
                value={analytics?.summary?.challengesCompleted ?? 0}
                className="tabular-nums"
              />
            </StatTile>
          </div>

          {/* Charts */}
          <div className="grid gap-4 lg:grid-cols-3">
            <Card variant="glass" className="p-5 sm:p-6 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="rounded-xl bg-olive-sage/20 p-2 text-olive-deep">
                    <BarChart3 className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-content-dark">
                      Momentum
                    </h3>
                    <p className="text-[11px] text-content-muted">
                      Tasks and habits completed per day
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-[11px] font-medium text-content-muted">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-olive-deep" /> Tasks
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-olive-sage" /> Habits
                  </span>
                </div>
              </div>

              <div className="mt-4 h-64 w-full">
                {derived.totalActions > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={trend}
                      margin={{ top: 8, right: 8, left: -22, bottom: 0 }}
                      style={{ cursor: derived.totalActions > 0 ? "pointer" : "default" }}
                      onClick={(state: any) => {
                        const point = state?.activePayload?.[0]?.payload as
                          | TrendPoint
                          | undefined;
                        if (point?.date) toggleDay(point.date);
                      }}
                    >
                      <defs>
                        <linearGradient id="tasksFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#34452E" stopOpacity={0.28} />
                          <stop offset="100%" stopColor="#34452E" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="habitsFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#9BA887" stopOpacity={0.32} />
                          <stop offset="100%" stopColor="#9BA887" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="4 4"
                        vertical={false}
                        stroke="#E8E7D8"
                      />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: "#777B70", fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                        interval={timeRange === "month" ? 4 : 0}
                        minTickGap={8}
                      />
                      <YAxis
                        tick={{ fill: "#777B70", fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                        allowDecimals={false}
                      />
                      <RechartsTooltip
                        content={<ChartTooltip />}
                        cursor={{ stroke: "#9BA887", strokeDasharray: "4 4" }}
                      />
                      <Area
                        type="monotone"
                        dataKey="tasks"
                        name="Tasks"
                        stroke="#34452E"
                        strokeWidth={2}
                        fill="url(#tasksFill)"
                        animationDuration={900}
                        activeDot={{ r: 4, strokeWidth: 2, fill: "#F7F5ED", stroke: "#34452E" }}
                      />
                      <Area
                        type="monotone"
                        dataKey="habits"
                        name="Habits"
                        stroke="#9BA887"
                        strokeWidth={2}
                        fill="url(#habitsFill)"
                        animationDuration={900}
                        activeDot={{ r: 4, strokeWidth: 2, fill: "#F7F5ED", stroke: "#9BA887" }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <BarChart3 className="mb-2 h-7 w-7 text-olive-sage/60" />
                    <p className="text-xs font-semibold text-content-dark">
                      No activity in this window yet
                    </p>
                    <p className="mt-1 max-w-[220px] text-[11px] text-content-muted">
                      Complete one task or habit and your line starts here.
                    </p>
                    <Link href="/tasks" className="mt-3">
                      <Button size="sm" variant="outline">
                        Open tasks
                      </Button>
                    </Link>
                  </div>
                )}
              </div>

              {/* Click a day in the chart or the strip to inspect it */}
              <AnimatePresence initial={false}>
                {selectedDay && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className="overflow-hidden"
                  >
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-olive-sage/40 bg-olive-sage/10 px-3 py-2.5">
                      <span className="flex items-center gap-1.5 text-[11px] font-bold text-olive-deep">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {formatDayLabel(selectedDay)}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <motion.span
                          key={`t-${selectedDay.date}`}
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-content-dark"
                        >
                          {selectedDay.tasks} tasks
                        </motion.span>
                        <motion.span
                          key={`h-${selectedDay.date}`}
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.04 }}
                          className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-content-dark"
                        >
                          {selectedDay.habits} habits
                        </motion.span>
                      </span>

                      <span className="text-[11px] text-content-muted">
                        {describeDay(selectedDay)}
                      </span>

                      <button
                        onClick={() => setSelectedDate(null)}
                        aria-label="Clear selected day"
                        className="ml-auto rounded-lg p-1 text-content-muted transition-colors hover:bg-white/70 hover:text-content-dark"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>

            {/* Mood breakdown */}
            <Card variant="glass" className="flex flex-col p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <span className="rounded-xl bg-amber-100 p-2 text-amber-700">
                  <Smile className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-content-dark">
                    Emotional balance
                  </h3>
                  <p className="text-[11px] text-content-muted">
                    All moods you have logged
                  </p>
                </div>
              </div>

              {moodTotal > 0 ? (
                <>
                  <div className="relative mt-2 h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={sortedMoods}
                          dataKey="count"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={70}
                          paddingAngle={3}
                          stroke="none"
                          animationDuration={900}
                        >
                          {sortedMoods.map((mood) => (
                            <Cell
                              key={mood.name}
                              fill={MOOD_META[mood.name]?.color ?? "#65764B"}
                            />
                          ))}
                        </Pie>
                        <RechartsTooltip content={<ChartTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-xl font-extrabold text-content-dark">
                        {moodTotal}
                      </span>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-content-muted">
                        logs
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 space-y-2 border-t border-cream-warm pt-3">
                    {sortedMoods.slice(0, 4).map((mood) => {
                      const color = MOOD_META[mood.name]?.color ?? "#65764B";
                      return (
                        <div key={mood.name} className="flex items-center gap-2">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                          <span className="w-14 shrink-0 text-[11px] font-medium capitalize text-content-dark">
                            {mood.name}
                          </span>
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-cream-warm">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{
                                width: `${(mood.count / maxMoodCount) * 100}%`,
                              }}
                              transition={{ duration: 0.7, ease: "easeOut" }}
                              className="h-full rounded-full"
                              style={{ backgroundColor: color }}
                            />
                          </div>
                          <span className="w-5 shrink-0 text-right text-[11px] font-bold tabular-nums text-content-dark">
                            {mood.count}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
                  <span className="text-2xl">🫧</span>
                  <p className="mt-2 text-xs font-semibold text-content-dark">
                    No moods logged yet
                  </p>
                  <p className="mt-1 max-w-[200px] text-[11px] text-content-muted">
                    A 10-second check-in is enough to spot patterns.
                  </p>
                  <Link href="/mood" className="mt-3">
                    <Button size="sm" variant="outline">
                      Log today&apos;s mood
                    </Button>
                  </Link>
                </div>
              )}
            </Card>
          </div>

          {/* Consistency */}
          <Card variant="glass" className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="rounded-xl bg-olive-sage/20 p-2 text-olive-deep">
                  <Activity className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-content-dark">
                    Consistency
                  </h3>
                  <p className="text-[11px] text-content-muted">
                    A quiet map of the days you showed up
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-cream-warm px-2.5 py-1 text-[10px] font-bold text-olive-deep">
                {derived.activeDays}/{trend.length || rangeDays} active days
              </span>
            </div>

            <div className="mt-4">
              <ConsistencyStrip
                data={trend}
                selectedDate={selectedDate}
                onSelect={toggleDay}
              />
            </div>

            <AnimatePresence initial={false}>
              {selectedDay && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="overflow-hidden"
                >
                  <div className="mt-3 flex items-center gap-2 rounded-lg border border-olive-sage/30 bg-olive-sage/10 px-3 py-2 text-[11px]">
                    <CalendarDays className="h-3.5 w-3.5 shrink-0 text-olive-deep" />
                    <span className="font-bold text-olive-deep">{formatDayLabel(selectedDay)}</span>
                    <span className="text-content-muted">
                      {selectedDay.tasks} tasks · {selectedDay.habits} habits ·{" "}
                      {describeDay(selectedDay)}
                    </span>
                    <button
                      onClick={() => setSelectedDate(null)}
                      aria-label="Clear selected day"
                      className="ml-auto rounded p-0.5 text-content-muted transition-colors hover:text-content-dark"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-cream-warm pt-4 sm:grid-cols-4">
              {[
                {
                  label: "Active days",
                  value: `${derived.activeDays}`,
                  hint: `of ${trend.length || rangeDays}`,
                },
                {
                  label: "Avg per day",
                  value: derived.perDay.toFixed(1),
                  hint: "actions",
                },
                {
                  label: "Best day",
                  value: derived.best ? derived.best.label : "—",
                  hint: derived.best
                    ? `${derived.best.tasks + derived.best.habits} actions`
                    : "no data",
                },
                {
                  label: "In this window",
                  value: `${derived.totalActions}`,
                  hint: "total actions",
                },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-content-muted">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-sm font-extrabold text-content-dark">
                    {item.value}
                  </p>
                  <p className="text-[10px] text-content-muted">{item.hint}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Gentle next step */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-content-muted">
            <span className="font-semibold text-content-dark">Next step:</span>
            {[
              { href: "/tasks", label: "Finish a task" },
              { href: "/habits", label: "Check a habit" },
              { href: "/mood", label: "Log your mood" },
              { href: "/journal", label: "Write a line" },
            ].map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="group inline-flex items-center gap-1 rounded-full border border-cream-warm bg-white/60 px-2.5 py-1 font-medium text-content-dark transition-all hover:border-olive-sage/60 hover:bg-white active:scale-95"
              >
                {action.label}
                <ArrowRight className="h-3 w-3 text-content-muted transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
