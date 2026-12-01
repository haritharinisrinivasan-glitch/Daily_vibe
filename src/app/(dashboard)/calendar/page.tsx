"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  CheckSquare,
  Flame,
  Smile,
  BookOpen,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface CalendarEventSummary {
  dateString: string;
  hasTasks: boolean;
  hasHabits: boolean;
  hasMood: boolean;
  hasJournal: boolean;
  tasksCount: number;
  habitsCount: number;
}

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarData, setCalendarData] = useState<Record<string, CalendarEventSummary>>({});
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [loading, setLoading] = useState(true);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  useEffect(() => {
    fetchCalendarData(year, month + 1);
  }, [year, month]);

  const fetchCalendarData = async (y: number, m: number) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/calendar?year=${y}&month=${m}`);
      if (res.ok) {
        const data = await res.json();
        setCalendarData(data.summary || {});
      }
    } catch (err) {
      console.error("Failed to load calendar", err);
    } finally {
      setLoading(false);
    }
  };

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Build Month Grid
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const days = [];
  for (let i = 0; i < firstDayIndex; i++) {
    days.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    days.push({ dayNumber: d, dateStr });
  }

  const selectedDetails = calendarData[selectedDate];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-content-dark tracking-tight">
            Integrated Lifestyle Calendar
          </h1>
          <p className="text-xs text-content-muted mt-1">
            A unified view of your daily tasks, habits, mood check-ins, and journal entries
          </p>
        </div>

        {/* Month Navigation */}
        <div className="flex items-center gap-3">
          <Button onClick={prevMonth} variant="outline" size="sm" aria-label="Previous month">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm font-bold text-content-dark min-w-[130px] text-center">
            {currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </span>
          <Button onClick={nextMonth} variant="outline" size="sm" aria-label="Next month">
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Calendar Grid & Detail View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Grid */}
        <Card variant="glass" className="lg:col-span-2 p-6">
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-content-muted uppercase tracking-wider mb-3">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {days.map((item, idx) => {
              if (!item) {
                return <div key={`empty-${idx}`} className="h-16 sm:h-20" />;
              }
              const isSelected = selectedDate === item.dateStr;
              const summary = calendarData[item.dateStr];
              const isToday =
                new Date().toISOString().split("T")[0] === item.dateStr;

              return (
                <button
                  key={item.dateStr}
                  onClick={() => setSelectedDate(item.dateStr)}
                  className={`h-16 sm:h-20 p-2 rounded-2xl flex flex-col justify-between text-left transition-all duration-150 border ${
                    isSelected
                      ? "bg-olive-deep text-cream-ivory border-olive-deep shadow-md scale-105"
                      : isToday
                      ? "bg-cream-warm border-olive-sage/60 text-content-dark"
                      : "bg-white/60 hover:bg-white border-cream-warm text-content-dark"
                  }`}
                >
                  <span
                    className={`text-xs font-bold ${
                      isSelected ? "text-cream-ivory" : "text-content-dark"
                    }`}
                  >
                    {item.dayNumber}
                  </span>

                  {/* Activity Indicator Dots */}
                  <div className="flex gap-1 flex-wrap">
                    {summary?.hasTasks && (
                      <span className="w-1.5 h-1.5 rounded-full bg-olive-sage" title="Tasks" />
                    )}
                    {summary?.hasHabits && (
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" title="Habits" />
                    )}
                    {summary?.hasMood && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" title="Mood" />
                    )}
                    {summary?.hasJournal && (
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-500" title="Journal" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-4 mt-6 pt-4 border-t border-cream-warm text-[11px] text-content-muted">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-olive-sage" /> Tasks
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" /> Habits
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Mood
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-purple-500" /> Journal
            </div>
          </div>
        </Card>

        {/* Selected Day Activities Card */}
        <Card variant="glass" className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <CalendarIcon className="w-4 h-4 text-olive" />
              <h3 className="text-base font-bold text-content-dark">
                Activities for {selectedDate}
              </h3>
            </div>

            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-white/70 border border-cream-warm flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <CheckSquare className="w-4 h-4 text-olive-deep" />
                  <span className="text-xs font-semibold text-content-dark">Tasks</span>
                </div>
                <Badge variant={selectedDetails?.hasTasks ? "sage" : "cream"} size="sm">
                  {selectedDetails?.tasksCount || 0} items
                </Badge>
              </div>

              <div className="p-3.5 rounded-xl bg-white/70 border border-cream-warm flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Flame className="w-4 h-4 text-amber-600" />
                  <span className="text-xs font-semibold text-content-dark">Habits Completed</span>
                </div>
                <Badge variant={selectedDetails?.hasHabits ? "amber" : "cream"} size="sm">
                  {selectedDetails?.habitsCount || 0} done
                </Badge>
              </div>

              <div className="p-3.5 rounded-xl bg-white/70 border border-cream-warm flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Smile className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-semibold text-content-dark">Mood Logged</span>
                </div>
                <Badge variant={selectedDetails?.hasMood ? "sage" : "cream"} size="sm">
                  {selectedDetails?.hasMood ? "Recorded" : "None"}
                </Badge>
              </div>

              <div className="p-3.5 rounded-xl bg-white/70 border border-cream-warm flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4 text-purple-600" />
                  <span className="text-xs font-semibold text-content-dark">Journal Entry</span>
                </div>
                <Badge variant={selectedDetails?.hasJournal ? "sage" : "cream"} size="sm">
                  {selectedDetails?.hasJournal ? "Written" : "None"}
                </Badge>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-cream-warm text-center">
            <p className="text-[11px] text-content-muted">
              Select any calendar date to inspect your daily lifestyle log.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
