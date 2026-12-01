"use client";

import React from "react";
import { Quote, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";

interface DailyQuoteProps {
  quote?: {
    text: string;
    author: string;
  };
}

export function DailyQuote({
  quote = {
    text: "Simplicity is the soul of efficiency and the heart of peace.",
    author: "Austin Freeman",
  },
}: DailyQuoteProps) {
  return (
    <Card
      variant="glass"
      className="relative overflow-hidden bg-gradient-to-br from-cream-ivory via-cream-warm/40 to-olive-sage/15 border border-olive-sage/30 shadow-subtle"
    >
      <div className="absolute top-4 right-4 text-olive-sage/30 pointer-events-none">
        <Quote className="w-16 h-16 opacity-30 rotate-12" />
      </div>

      <div className="relative z-10 flex flex-col gap-2">
        <div className="flex items-center gap-2 text-olive-deep text-xs font-bold tracking-wider uppercase">
          <Sparkles className="w-3.5 h-3.5 text-olive" />
          <span>Daily Mindset</span>
        </div>
        <p className="text-base sm:text-lg font-serif italic text-content-dark leading-relaxed mt-1">
          &ldquo;{quote.text}&rdquo;
        </p>
        <p className="text-xs font-semibold text-content-muted mt-1">
          — {quote.author}
        </p>
      </div>
    </Card>
  );
}
