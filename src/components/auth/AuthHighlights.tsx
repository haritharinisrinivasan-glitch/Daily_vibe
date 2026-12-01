"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Compass, Flame, Smile } from "lucide-react";

const HIGHLIGHTS = [
  { icon: Flame, text: "Build streaks that actually stick" },
  { icon: BookOpen, text: "A private journal for your daily thoughts" },
  { icon: Compass, text: "One curated micro-challenge every day" },
  { icon: Smile, text: "Notice your mood patterns over time" },
];

/**
 * A quiet, rotating hint line under the auth card so the page never feels static.
 */
export function AuthHighlights() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % HIGHLIGHTS.length);
    }, 4200);
    return () => clearInterval(timer);
  }, []);

  const highlight = HIGHLIGHTS[index];
  const Icon = highlight.icon;

  return (
    <div className="relative mt-6 h-8 flex items-center justify-center" aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
          transition={{ duration: 0.28 }}
          className="flex items-center gap-2 rounded-full border border-cream-warm bg-white/60 px-3.5 py-1.5 text-xs font-medium text-content-muted backdrop-blur-sm"
        >
          <Icon className="w-3.5 h-3.5 text-olive" />
          {highlight.text}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
