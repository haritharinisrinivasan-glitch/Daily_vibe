"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Smile,
  Flame,
  BookOpen,
  Calendar,
  BarChart3,
  Award,
  Shield,
  Clock,
  Compass,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function LandingPage() {
  const features = [
    {
      title: "Mindful Task Execution",
      description:
        "Structure tasks by urgency and priority without cognitive overload. Filter, track due dates, and feel accomplished.",
      icon: CheckCircle2,
      accent: "bg-olive-sage/20 text-olive-deep",
    },
    {
      title: "Holistic Mood Log",
      description:
        "Understand your emotional state through daily check-ins, mindful reflections, and emotional trend analytics.",
      icon: Smile,
      accent: "bg-amber-100 text-amber-800",
    },
    {
      title: "Habit Streak Engine",
      description:
        "Form lifelong beneficial patterns with daily tracking, visual streak rings, and timezone-aware consistency metrics.",
      icon: Flame,
      accent: "bg-emerald-100 text-emerald-800",
    },
    {
      title: "Private Visual Journal",
      description:
        "Record deep thoughts, daily gratitude, and memories with secure Cloudinary image attachments and custom tags.",
      icon: BookOpen,
      accent: "bg-cream-warm text-content-dark",
    },
    {
      title: "Curated Daily Challenges",
      description:
        "Step beyond your comfort zone with micro-challenges in wellness, learning, productivity, and mindfulness.",
      icon: Compass,
      accent: "bg-olive/20 text-olive-deep",
    },
    {
      title: "Progress & Milestone Rewards",
      description:
        "Witness your evolution through Recharts visualization, earn achievement badges, and celebrate personal milestones.",
      icon: Award,
      accent: "bg-amber-100 text-amber-900",
    },
  ];

  const benefits = [
    {
      title: "Calm Olive Aesthetics",
      description:
        "Designed to soothe sensory fatigue with glassmorphic cards, natural earth tones, and distraction-free typography.",
      icon: Sparkles,
    },
    {
      title: "Bank-Grade Privacy",
      description:
        "Zero tracking or ad networks. Your journal, mood entries, and lifestyle habits remain strictly your private sanctuary.",
      icon: Shield,
    },
    {
      title: "Consistent Daily Cadence",
      description:
        "A cohesive morning and evening routine that turns scattered goals into a steady, enjoyable lifestyle vibe.",
      icon: Clock,
    },
  ];

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="pt-20 sm:pt-28 pb-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cream-warm border border-olive-sage/40 text-olive-deep text-xs font-semibold shadow-subtle mb-6"
        >
          <Sparkles className="w-3.5 h-3.5 text-olive" />
          <span>Mindful Daily Productivity &amp; Lifestyle Hub</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-6xl font-extrabold tracking-tight text-content-dark leading-[1.15]"
        >
          Elevate Your Daily Cadence,{" "}
          <span className="text-olive underline decoration-olive-sage/40 decoration-wavy">
            Cultivate Your Vibe.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-base sm:text-lg text-content-muted max-w-2xl leading-relaxed"
        >
          Daily Vibe blends task management, habit mastery, mood tracking, personal journaling, and daily micro-challenges into a calming, olive-toned sanctuary.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-8 flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
        >
          <Link href="/register">
            <Button size="lg" className="w-full sm:w-auto gap-2 text-sm shadow-md">
              Start Your Journey <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="lg" className="w-full sm:w-auto text-sm">
              Sign In to Your Space
            </Button>
          </Link>
        </motion.div>

        {/* Interactive Dashboard Preview Mockup */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="mt-14 w-full rounded-3xl p-3 sm:p-5 glass-panel border border-cream-warm shadow-glass-lg relative overflow-hidden"
        >
          <div className="rounded-2xl bg-cream-soft border border-cream-warm/70 p-6 sm:p-8 text-left shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-cream-warm pb-6">
              <div>
                <span className="text-xs font-bold text-olive uppercase tracking-wider">
                  Live Preview
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-content-dark">
                  Good morning, Harit
                </h3>
                <p className="text-xs text-content-muted">
                  Saturday, Today • 12 Day Streak
                </p>
              </div>
              <div className="flex gap-2">
                <Badge variant="sage">4/5 Tasks Done</Badge>
                <Badge variant="amber">Mood: Calm &amp; Focused</Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div className="p-4 rounded-xl bg-white/80 border border-cream-warm">
                <span className="text-[11px] font-semibold text-content-muted uppercase">
                  Habit Consistency
                </span>
                <p className="text-xl font-bold text-content-dark mt-1">85%</p>
                <p className="text-xs text-olive font-medium mt-0.5">
                  12 days active streak
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white/80 border border-cream-warm">
                <span className="text-[11px] font-semibold text-content-muted uppercase">
                  Today&apos;s Challenge
                </span>
                <p className="text-sm font-bold text-content-dark mt-1 truncate">
                  Digital Detox Walk
                </p>
                <p className="text-xs text-amber-700 font-medium mt-0.5">
                  +25 points ready
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white/80 border border-cream-warm">
                <span className="text-[11px] font-semibold text-content-muted uppercase">
                  Mindset Quote
                </span>
                <p className="text-xs italic text-content-dark mt-1 font-serif">
                  &ldquo;Simplicity is the soul of peace.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <Badge variant="sage" className="mb-2">
            Features
          </Badge>
          <h2 className="text-3xl font-extrabold text-content-dark">
            Everything You Need For A Balanced Day
          </h2>
          <p className="text-sm text-content-muted mt-2">
            No clutter. No endless settings. Just clean, mindful tools that harmonize your life.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <Card
                key={i}
                variant="glass"
                hoverEffect
                className="flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-4 ${f.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-content-dark">{f.title}</h3>
                  <p className="text-xs text-content-muted mt-2 leading-relaxed">
                    {f.description}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl p-8 sm:p-12 glass-panel border border-cream-warm shadow-glass">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-olive">
              The Daily Vibe Advantage
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-content-dark mt-1">
              Mindfulness Meets High Agency
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {benefits.map((b, idx) => {
              const Icon = b.icon;
              return (
                <div key={idx} className="flex flex-col items-center text-center">
                  <div className="w-12 h-12 rounded-2xl bg-olive-deep text-cream-ivory flex items-center justify-center mb-4 shadow-sm">
                    <Icon className="w-6 h-6 text-cream-warm" />
                  </div>
                  <h4 className="text-base font-bold text-content-dark">{b.title}</h4>
                  <p className="text-xs text-content-muted mt-2 leading-relaxed">
                    {b.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Call to Action CTA */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="rounded-3xl p-10 sm:p-14 bg-gradient-to-r from-olive-deep to-olive text-cream-ivory shadow-glass-lg relative overflow-hidden">
          <div className="relative z-10 flex flex-col items-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Ready to find your daily rhythm?
            </h2>
            <p className="text-sm sm:text-base text-cream-warm/90 mt-3 max-w-lg">
              Join Daily Vibe today. Start prioritizing what truly brings clarity and joy to your life.
            </p>
            <Link href="/register" className="mt-8">
              <Button
                variant="secondary"
                size="lg"
                className="font-bold text-olive-deep gap-2 shadow-md hover:bg-white"
              >
                Create Your Account Free <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
