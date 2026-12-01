"use client";

import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";

export interface AuthSuccessOverlayProps {
  open: boolean;
  title: string;
  subtitle?: string;
  badge?: string;
  /** Fire a confetti burst (used on registration). */
  celebrate?: boolean;
  /** How long the overlay stays up before onDone fires, in ms. */
  duration?: number;
  onDone?: () => void;
}

/**
 * Full-screen success moment shown right before redirecting into the dashboard.
 */
export function AuthSuccessOverlay({
  open,
  title,
  subtitle,
  badge,
  celebrate = false,
  duration = 2000,
  onDone,
}: AuthSuccessOverlayProps) {
  const reduceMotion = useReducedMotion();
  const onDoneRef = useRef(onDone);
  const hasCelebrated = useRef(false);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (!open) {
      hasCelebrated.current = false;
      return;
    }

    let cancelled = false;

    if (celebrate && !reduceMotion && !hasCelebrated.current) {
      hasCelebrated.current = true;
      import("canvas-confetti")
        .then(({ default: confetti }) => {
          if (cancelled) return;
          const colors = ["#34452E", "#65764B", "#9BA887", "#E8E7D8", "#D9A029"];

          confetti({
            particleCount: 70,
            spread: 70,
            startVelocity: 38,
            origin: { x: 0.5, y: 0.42 },
            colors,
            disableForReducedMotion: true,
          });

          setTimeout(() => {
            if (cancelled) return;
            confetti({
              particleCount: 45,
              spread: 110,
              startVelocity: 26,
              decay: 0.92,
              scalar: 0.9,
              origin: { x: 0.5, y: 0.45 },
              colors,
              disableForReducedMotion: true,
            });
          }, 180);
        })
        .catch(() => {
          /* confetti is decorative — never block the redirect */
        });
    }

    const timer = setTimeout(() => {
      if (!cancelled) onDoneRef.current?.();
    }, duration);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, celebrate, duration, reduceMotion]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-cream-ivory/70 px-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            className="relative w-full max-w-sm rounded-3xl border border-cream-warm bg-cream-soft p-8 text-center shadow-glass-lg"
          >
            <div className="relative mx-auto mb-5 flex h-16 w-16 items-center justify-center">
              <motion.span
                className="absolute inset-0 rounded-full bg-olive-sage/25"
                animate={reduceMotion ? undefined : { scale: [1, 1.35, 1], opacity: [0.7, 0.2, 0.7] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.span
                className="relative flex h-14 w-14 items-center justify-center rounded-full bg-olive-deep text-cream-ivory shadow-md"
                initial={{ rotate: -12, scale: 0.8 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 14 }}
              >
                <Sparkles className="h-7 w-7 text-cream-warm" />
              </motion.span>
            </div>

            <motion.h2
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="text-xl font-bold tracking-tight text-content-dark"
            >
              {title}
            </motion.h2>

            {subtitle && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.14 }}
                className="mt-1.5 text-xs leading-relaxed text-content-muted"
              >
                {subtitle}
              </motion.p>
            )}

            {badge && (
              <motion.span
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 300, damping: 18 }}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-olive-sage/40 bg-olive-sage/20 px-3 py-1 text-xs font-semibold text-olive-deep"
              >
                {badge}
              </motion.span>
            )}

            <motion.div
              className="mt-6 h-1 w-full overflow-hidden rounded-full bg-cream-warm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.24 }}
            >
              <motion.div
                className="h-full rounded-full bg-olive"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: Math.max(duration - 120, 400) / 1000, ease: "linear" }}
              />
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
