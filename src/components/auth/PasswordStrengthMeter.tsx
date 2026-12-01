"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X, ShieldCheck } from "lucide-react";
import { analyzePassword, type PasswordStrength } from "@/lib/password";
import { cn } from "@/lib/utils";

const STRENGTH_META: Record<
  Exclude<PasswordStrength, "empty">,
  { label: string; text: string; bar: string; glow: string; ring: string }
> = {
  weak: {
    label: "Weak",
    text: "text-red-600",
    bar: "bg-red-500",
    glow: "shadow-[0_0_10px_rgba(239,68,68,0.45)]",
    ring: "ring-red-200",
  },
  medium: {
    label: "Medium",
    text: "text-amber-600",
    bar: "bg-amber-500",
    glow: "shadow-[0_0_10px_rgba(245,158,11,0.45)]",
    ring: "ring-amber-200",
  },
  strong: {
    label: "Strong",
    text: "text-olive-deep",
    bar: "bg-olive",
    glow: "shadow-[0_0_10px_rgba(101,118,75,0.5)]",
    ring: "ring-olive-sage/40",
  },
};

export function PasswordStrengthMeter({
  password,
  className,
}: {
  password: string;
  className?: string;
}) {
  const { strength, score, checks, isCommon } = analyzePassword(password);
  const meta = strength === "empty" ? null : STRENGTH_META[strength];

  return (
    <div className={cn("space-y-2", className)}>
      {/* Three segment bar */}
      <div className="flex gap-1.5" aria-hidden="true">
        {[1, 2, 3].map((segment) => {
          const active = score >= segment;
          return (
            <div
              key={segment}
              className={cn(
                "h-1.5 flex-1 overflow-hidden rounded-full bg-cream-warm",
                active && meta?.ring,
                active && "ring-1"
              )}
            >
              <motion.div
                className={cn("h-full w-full origin-left rounded-full", meta?.bar, active && meta?.glow)}
                initial={false}
                animate={{ scaleX: active ? 1 : 0 }}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
              />
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2" role="status" aria-live="polite">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-content-muted">
          Password strength
        </span>
        <AnimatePresence mode="wait" initial={false}>
          {meta ? (
            <motion.span
              key={strength}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className={cn("text-xs font-bold", meta.text)}
            >
              {meta.label}
            </motion.span>
          ) : (
            <motion.span
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-[11px] text-content-muted"
            >
              8+ chars, mixed case, a number &amp; a symbol
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Requirement checklist */}
      <AnimatePresence initial={false}>
        {password.length > 0 && (
          <motion.ul
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 gap-1 overflow-hidden pt-0.5 sm:grid-cols-2"
          >
            {checks.map((check) => (
              <motion.li
                key={check.id}
                layout
                className={cn(
                  "flex items-center gap-1.5 text-[11px] transition-colors",
                  check.passed ? "text-olive-deep" : "text-content-muted"
                )}
              >
                <motion.span
                  className={cn(
                    "flex h-3.5 w-3.5 flex-shrink-0 items-center justify-center rounded-full",
                    check.passed ? "bg-olive/15 text-olive-deep" : "bg-cream-warm text-content-muted"
                  )}
                  animate={check.passed ? { scale: [1, 1.25, 1] } : { scale: 1 }}
                  transition={{ duration: 0.25 }}
                >
                  {check.passed ? (
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  ) : (
                    <X className="h-2.5 w-2.5" strokeWidth={3} />
                  )}
                </motion.span>
                {check.label}
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isCommon && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex items-center gap-1.5 text-[11px] font-medium text-amber-700"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            This is a commonly used password — pick something more unique.
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
