"use client";

import React from "react";
import Link from "next/link";
import { CheckSquare, Smile, Flame, BookOpen } from "lucide-react";
import { Card } from "@/components/ui/Card";

export function QuickActions() {
  const actions = [
    {
      title: "Add Task",
      description: "Organize priorities",
      href: "/tasks",
      icon: CheckSquare,
      color: "bg-olive-sage/20 text-olive-deep",
    },
    {
      title: "Log Mood",
      description: "Daily reflection",
      href: "/mood",
      icon: Smile,
      color: "bg-amber-100 text-amber-800",
    },
    {
      title: "Check Habits",
      description: "Keep the streak",
      href: "/habits",
      icon: Flame,
      color: "bg-emerald-100 text-emerald-800",
    },
    {
      title: "Write Journal",
      description: "Capture thoughts",
      href: "/journal",
      icon: BookOpen,
      color: "bg-cream-warm text-content-dark",
    },
  ];

  return (
    <Card variant="glass" className="p-6">
      <h3 className="text-sm font-bold text-content-dark tracking-wide uppercase mb-4">
        Quick Actions
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <Link
              key={act.title}
              href={act.href}
              className="flex flex-col items-center text-center p-3.5 rounded-2xl bg-white/60 hover:bg-white border border-cream-warm hover:border-olive-sage/50 transition-all duration-200 hover:-translate-y-0.5 shadow-subtle group"
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2.5 transition-transform group-hover:scale-110 ${act.color}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-content-dark group-hover:text-olive-deep">
                {act.title}
              </span>
              <span className="text-[10px] text-content-muted mt-0.5">
                {act.description}
              </span>
            </Link>
          );
        })}
      </div>
    </Card>
  );
}
