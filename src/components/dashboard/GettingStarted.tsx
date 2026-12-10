"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Circle, Flame, Smile, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

const DISMISS_KEY = "dailyvibe:onboarding-dismissed";

export interface GettingStartedProps {
  /** Any task exists (completed or not). */
  hasTask: boolean;
  /** Any habit exists. */
  hasHabit: boolean;
  /** A mood entry exists for today. */
  hasMood: boolean;
  firstName?: string;
}

export function GettingStarted({ hasTask, hasHabit, hasMood, firstName }: GettingStartedProps) {
  // Read localStorage after mount so server and client markup agree.
  const [mounted, setMounted] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      setDismissed(window.localStorage.getItem(DISMISS_KEY) === "1");
    } catch {
      // Private mode / storage disabled — just show the card.
    }
  }, []);

  const steps = [
    {
      title: "Add your first task",
      description: "One thing you want done today. It takes ten seconds.",
      href: "/tasks",
      done: hasTask,
      icon: CheckCircle2,
    },
    {
      title: "Pick a habit to keep",
      description: "Habits are what build the streak and the grid below.",
      href: "/habits",
      done: hasHabit,
      icon: Flame,
    },
    {
      title: "Log how you feel",
      description: "Tap an emoji on this page — no writing required.",
      href: "/mood",
      done: hasMood,
      icon: Smile,
    },
  ];

  const doneCount = steps.filter((s) => s.done).length;
  const allDone = doneCount === steps.length;

  function dismiss() {
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore — the card will simply reappear next visit.
    }
  }

  // Nothing to show until we know the user's dismissal choice.
  if (!mounted || dismissed || allDone) return null;

  const percent = Math.round((doneCount / steps.length) * 100);

  return (
    <Card variant="glass" className="p-6 relative overflow-hidden">
      <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-olive-sage/10 blur-2xl pointer-events-none" />

      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss getting started"
        className="absolute top-4 right-4 p-1.5 rounded-lg text-content-subtle hover:text-content-dark hover:bg-cream-warm/70 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="relative">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-olive-deep" />
          <h3 className="text-base font-bold text-content-dark">
            {firstName ? `Welcome, ${firstName}` : "Getting started"}
          </h3>
        </div>
        <p className="text-xs text-content-muted mt-1">
          Three steps and the app starts working for you. {doneCount} of {steps.length} done.
        </p>

        <div
          className="mt-4 h-1.5 w-full rounded-full bg-cream-warm overflow-hidden"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-olive transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>

        <ul className="mt-4 space-y-2">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <li key={step.title}>
                <Link
                  href={step.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors",
                    step.done
                      ? "border-transparent bg-olive-sage/10"
                      : "border-cream-warm bg-white/60 hover:border-olive-sage/50 hover:bg-white"
                  )}
                >
                  {step.done ? (
                    <CheckCircle2 className="w-4 h-4 text-olive shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-content-subtle shrink-0" />
                  )}

                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        "text-sm font-semibold truncate",
                        step.done
                          ? "text-content-muted line-through decoration-olive-sage/60"
                          : "text-content-dark"
                      )}
                    >
                      {step.title}
                    </p>
                    {!step.done && (
                      <p className="text-[11px] text-content-muted truncate">
                        {step.description}
                      </p>
                    )}
                  </div>

                  {!step.done && (
                    <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-olive">
                      Start <ArrowRight className="w-3 h-3" />
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </Card>
  );
}
