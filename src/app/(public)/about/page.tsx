import React from "react";
import Link from "next/link";
import { Sparkles, Heart, Leaf, Shield, Compass } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="text-center max-w-2xl mx-auto">
        <Badge variant="sage" className="mb-3">
          Our Philosophy
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-content-dark tracking-tight">
          Mindfulness &amp; Momentum
        </h1>
        <p className="mt-4 text-base text-content-muted leading-relaxed">
          Daily Vibe was founded on the belief that personal productivity shouldn&apos;t feel like a high-pressure corporate sprint. It should feel like a calming, intentional rhythm.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card variant="glass" className="p-6">
          <div className="w-10 h-10 rounded-xl bg-olive-sage/20 text-olive-deep flex items-center justify-center mb-4">
            <Leaf className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-content-dark">Organic Simplicity</h3>
          <p className="text-xs text-content-muted mt-2 leading-relaxed">
            We avoid chaotic notifications, bloated feature graphs, and noisy gamification tricks. Every screen in Daily Vibe is crafted to calm the nervous system and highlight what matters.
          </p>
        </Card>

        <Card variant="glass" className="p-6">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center mb-4">
            <Compass className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-content-dark">Holistic Growth</h3>
          <p className="text-xs text-content-muted mt-2 leading-relaxed">
            True productivity connects how you feel with what you do. By combining tasks with mood reflection and habit consistency, Daily Vibe nurtures your complete lifestyle.
          </p>
        </Card>
      </div>

      <Card variant="glass" className="p-8 text-center bg-cream-soft">
        <h2 className="text-xl font-bold text-content-dark">Join Our Mindful Movement</h2>
        <p className="text-xs text-content-muted mt-2 max-w-md mx-auto">
          Take control of your daily rhythm and rediscover clarity. No credit card required.
        </p>
        <div className="mt-6">
          <Link href="/register">
            <Button size="md">Get Started with Daily Vibe</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
