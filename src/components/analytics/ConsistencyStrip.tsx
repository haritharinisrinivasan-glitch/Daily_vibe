"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface ActivityDay {
  label: string;
  date?: string;
  tasks: number;
  habits: number;
}

interface ConsistencyStripProps {
  data: ActivityDay[];
  selectedDate?: string | null;
  onSelect?: (date: string) => void;
}

const LEVEL_STYLES = [
  "bg-cream-warm/80",
  "bg-olive-sage/30",
  "bg-olive-sage/60",
  "bg-olive/70",
  "bg-olive-deep",
];

/**
 * A compact "show-up" heat strip: one cell per day, tinted by how much
 * the user actually completed. Click a day to inspect it.
 */
export function ConsistencyStrip({ data, selectedDate, onSelect }: ConsistencyStripProps) {
  const max = Math.max(1, ...data.map((d) => d.tasks + d.habits));
  const showLabels = data.length <= 7;

  return (
    <div>
      <div className="flex items-end gap-1" role="group" aria-label="Daily activity heat strip">
        {data.map((day, index) => {
          const total = day.tasks + day.habits;
          const level = total === 0 ? 0 : Math.min(4, Math.ceil((total / max) * 4));
          const isSelected = !!day.date && day.date === selectedDate;
          const clickable = !!day.date && !!onSelect;

          return (
            <motion.button
              key={`${day.date ?? day.label}-${index}`}
              type="button"
              disabled={!clickable}
              onClick={() => day.date && onSelect?.(day.date)}
              aria-pressed={isSelected}
              aria-label={`${day.label}: ${day.tasks} tasks, ${day.habits} habits`}
              initial={{ opacity: 0, scaleY: 0.3 }}
              animate={{ opacity: 1, scaleY: 1 }}
              transition={{
                duration: 0.25,
                delay: Math.min(index, 12) * 0.02,
                ease: "easeOut",
              }}
              whileHover={clickable ? { scaleY: 1.12 } : undefined}
              whileTap={clickable ? { scale: 0.94 } : undefined}
              style={{ transformOrigin: "bottom" }}
              className={cn(
                "h-7 flex-1 rounded-md ring-1 ring-inset ring-white/20 transition-all",
                LEVEL_STYLES[level],
                clickable && "cursor-pointer hover:ring-olive/40",
                isSelected && "ring-2 ring-olive-deep ring-offset-1 ring-offset-cream-ivory"
              )}
            />
          );
        })}
      </div>

      {showLabels && (
        <div className="mt-1.5 flex gap-1">
          {data.map((day, index) => (
            <span
              key={`${day.label}-${index}`}
              className={cn(
                "flex-1 text-center text-[10px] font-medium transition-colors",
                day.date && day.date === selectedDate
                  ? "font-bold text-olive-deep"
                  : "text-content-muted"
              )}
            >
              {day.label.slice(0, 2)}
            </span>
          ))}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between">
        <span className="text-[10px] font-medium text-content-muted">
          Every square is a day you showed up — click one
        </span>
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-content-muted">less</span>
          {LEVEL_STYLES.map((style) => (
            <span key={style} className={`h-2 w-2 rounded-[3px] ${style}`} />
          ))}
          <span className="text-[10px] text-content-muted">more</span>
        </div>
      </div>
    </div>
  );
}
