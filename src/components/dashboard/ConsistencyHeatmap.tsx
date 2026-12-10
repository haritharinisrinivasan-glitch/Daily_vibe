"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface HeatmapDay {
  date: string;
  habits: number;
  tasks: number;
  moods: number;
  score: number;
}

const DAYS = 91; // 13 weeks

const LEVEL_CLASSES = [
  "bg-cream-warm/70",
  "bg-olive-sage/40",
  "bg-olive-sage/70",
  "bg-olive",
  "bg-olive-deep",
];

function levelFor(score: number) {
  if (score <= 0) return 0;
  if (score === 1) return 1;
  if (score <= 3) return 2;
  if (score <= 5) return 3;
  return 4;
}

export function ConsistencyHeatmap() {
  const [grid, setGrid] = useState<HeatmapDay[] | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch(`/api/analytics/heatmap?days=${DAYS}`);
        if (!res.ok) return;
        const json = await res.json();
        if (!cancelled) setGrid(json.grid ?? []);
      } catch (err) {
        console.error("Failed to load activity heatmap", err);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const { columns, activeDays, totalScore } = useMemo(() => {
    if (!grid || grid.length === 0) {
      return { columns: [] as HeatmapDay[][], activeDays: 0, totalScore: 0 };
    }

    // Pad the start so the first column begins on a Sunday.
    const first = new Date(`${grid[0].date}T00:00:00Z`);
    const leading = first.getUTCDay();
    const padded: (HeatmapDay | null)[] = [...Array(leading).fill(null), ...grid];

    const cols: HeatmapDay[][] = [];
    for (let i = 0; i < padded.length; i += 7) {
      cols.push(padded.slice(i, i + 7).filter(Boolean) as HeatmapDay[]);
    }

    return {
      columns: cols,
      activeDays: grid.filter((d) => d.score > 0).length,
      totalScore: grid.reduce((sum, d) => sum + d.score, 0),
    };
  }, [grid]);

  return (
    <Card variant="glass" className="p-6">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-content-dark flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-600" />
            Consistency
          </h3>
          <p className="text-xs text-content-muted mt-0.5">
            {grid
              ? `${activeDays} active day${activeDays === 1 ? "" : "s"} in the last ${DAYS} days`
              : "Loading your history…"}
          </p>
        </div>
        {grid && (
          <span className="text-xs font-semibold text-olive whitespace-nowrap">
            {totalScore} actions
          </span>
        )}
      </div>

      {grid && grid.length > 0 ? (
        <>
          <div className="flex gap-[3px] overflow-x-auto pb-1">
            {columns.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-[3px]">
                {Array.from({ length: 7 }).map((_, di) => {
                  const day = week[di];
                  if (!day) {
                    return <div key={di} className="w-3 h-3 rounded-[3px] bg-transparent" />;
                  }
                  return (
                    <div
                      key={di}
                      title={`${day.date} · ${day.habits} habits, ${day.tasks} tasks, ${day.moods} moods`}
                      className={cn(
                        "w-3 h-3 rounded-[3px] transition-transform hover:scale-125",
                        LEVEL_CLASSES[levelFor(day.score)]
                      )}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end gap-1.5 mt-3 text-[10px] text-content-muted">
            <span>Less</span>
            {LEVEL_CLASSES.map((cls, i) => (
              <span key={i} className={cn("w-3 h-3 rounded-[3px]", cls)} />
            ))}
            <span>More</span>
          </div>
        </>
      ) : (
        <div className="h-[81px] flex items-center justify-center text-xs text-content-muted">
          {grid ? "Tick a habit to start your grid." : ""}
        </div>
      )}
    </Card>
  );
}
