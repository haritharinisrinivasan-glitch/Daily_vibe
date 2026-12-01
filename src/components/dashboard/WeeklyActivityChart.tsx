"use client";

import React, { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import { Card } from "@/components/ui/Card";
import { BarChart3 } from "lucide-react";

interface WeeklyActivityChartProps {
  data?: {
    day: string;
    tasksCompleted: number;
    habitsCompleted: number;
  }[];
}

const defaultData = [
  { day: "Mon", tasksCompleted: 4, habitsCompleted: 3 },
  { day: "Tue", tasksCompleted: 6, habitsCompleted: 4 },
  { day: "Wed", tasksCompleted: 5, habitsCompleted: 5 },
  { day: "Thu", tasksCompleted: 7, habitsCompleted: 4 },
  { day: "Fri", tasksCompleted: 8, habitsCompleted: 5 },
  { day: "Sat", tasksCompleted: 3, habitsCompleted: 3 },
  { day: "Sun", tasksCompleted: 4, habitsCompleted: 4 },
];

export function WeeklyActivityChart({ data = defaultData }: WeeklyActivityChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <Card variant="glass" className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-olive-sage/20 text-olive-deep">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-content-dark">Weekly Momentum</h3>
            <p className="text-xs text-content-muted">Tasks vs habits completed</p>
          </div>
        </div>
      </div>

      <div className="h-64 w-full">
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis
                dataKey="day"
                stroke="#777B70"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#777B70"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(247, 245, 237, 0.95)",
                  borderColor: "#E8E7D8",
                  borderRadius: "1rem",
                  fontSize: "12px",
                  boxShadow: "0 8px 24px rgba(52, 69, 46, 0.1)",
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }}
                iconType="circle"
              />
              <Bar
                name="Tasks"
                dataKey="tasksCompleted"
                fill="#34452E"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                name="Habits"
                dataKey="habitsCompleted"
                fill="#9BA887"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-xs text-content-muted">
            Loading activity data...
          </div>
        )}
      </div>
    </Card>
  );
}
