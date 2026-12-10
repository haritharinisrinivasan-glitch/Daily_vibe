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
  BarChart3,
  Compass,
  Shield,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function LandingPage() {
  // Three cards, not six. Most visitors read the first row and scroll.
  const features = [
    {
      title: "Plan your day",
      description: "Capture tasks, set priorities, and clear the list one tick at a time.",
      icon: CheckCircle2,
      accent: "bg-olive-sage/20 text-olive-deep",
    },
    {
      title: "Build the streak",
      description: "Tick a habit daily and watch the chain grow. Miss a day and it resets.",
      icon: Flame,
      accent: "bg-amber-100 text-amber-800",
    },
    {
      title: "See your patterns",
      description: "Mood, habits and progress on one screen, so trends are obvious.",
      icon: BarChart3,
      accent: "bg-emerald-100 text-emerald-800",
    },
  ];

  const benefits = [
    {
      title: "Private by default",
      description: "No ads, no tracking. Your journal stays yours.",
      icon: Shield,
    },
    {
      title: "Calm by design",
      description: "Soft earth tones built for low-friction daily use.",
      icon: Sparkles,
    },
    {
      title: "Five minutes a day",
      description: "One check-in, a few ticks, done.",
      icon: Clock,
    },
  ];

  const pillars = [
    { label: "Tasks", icon: CheckCircle2 },
    { label: "Habits", icon: Flame },
    { label: "Mood", icon: Smile },
    { label: "Journal", icon: BookOpen },
    { label: "Challenges", icon: Compass },
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero */}
      <section className="pt-20 sm:pt-24 pb-8 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto text-center flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cream-warm border border-olive-sage/40 text-olive-deep text-xs font-semibold shadow-subtle mb-6"
        >
          <Sparkles className="w-3.5 h-3.5 text-olive" />
          <span>Mindful productivity, made simple</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-6xl font-extrabold tracking-tight text-content-dark leading-[1.15]"
        >
          Build a calmer,{" "}
          <span className="text-olive underline decoration-olive-sage/40 decoration-wavy">
            more consistent day.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-5 text-base sm:text-lg text-content-muted max-w-xl leading-relaxed"
        >
          Tasks, habits, mood and journaling in one quiet place.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-8 flex flex-col sm:flex-row gap-3 w-full sm:w-auto"
        >
          <Link href="/register">
            <Button size="lg" className="w-full sm:w-auto gap-2 text-sm shadow-md">
              Start free <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="lg" className="w-full sm:w-auto text-sm">
              Sign in
            </Button>
          </Link>
        </motion.div>

        {/* Pillars strip — replaces the paragraph that listed these in prose */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-2"
        >
          {pillars.map(({ label, icon: Icon }) => (
            <span
              key={label}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cream-soft border border-cream-warm text-xs font-medium text-content-muted"
            >
              <Icon className="w-3.5 h-3.5 text-olive" />
              {label}
            </span>
          ))}
        </motion.div>

        {/* Preview — generic sample, no personal data */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="mt-14 w-full rounded-3xl p-3 sm:p-5 glass-panel border border-cream-warm shadow-glass-lg relative overflow-hidden"
        >
          <div className="rounded-2xl bg-cream-soft border border-cream-warm/70 p-6 sm:p-8 text-left shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-cream-warm pb-6">
              <div>
                <span className="text-xs font-bold text-olive uppercase tracking-wider">
                  Today
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-content-dark">
                  Your daily overview
                </h3>
                <p className="text-xs text-content-muted">
                  A sample of what your dashboard looks like.
                </p>
              </div>
              <div className="flex gap-2">
                <Badge variant="sage">3 of 5 tasks</Badge>
                <Badge variant="amber">Mood logged</Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div className="p-4 rounded-xl bg-white/80 border border-cream-warm">
                <span className="text-[11px] font-semibold text-content-muted uppercase">
                  Habit streak
                </span>
                <p className="text-xl font-bold text-content-dark mt-1 flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-amber-600" /> 7 days
                </p>
                <p className="text-xs text-olive font-medium mt-0.5">Keep the chain going</p>
              </div>

              <div className="p-4 rounded-xl bg-white/80 border border-cream-warm">
                <span className="text-[11px] font-semibold text-content-muted uppercase">
                  Daily challenge
                </span>
                <p className="text-sm font-bold text-content-dark mt-1 truncate flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-olive" /> Digital sunset walk
                </p>
                <p className="text-xs text-amber-700 font-medium mt-0.5">+25 points</p>
              </div>

              <div className="p-4 rounded-xl bg-white/80 border border-cream-warm">
                <span className="text-[11px] font-semibold text-content-muted uppercase">
                  Mindset
                </span>
                <p className="text-xs italic text-content-dark mt-1 font-serif">
                  &ldquo;Simplicity is the soul of peace.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-10">
          <Badge variant="sage" className="mb-2">
            Features
          </Badge>
          <h2 className="text-3xl font-extrabold text-content-dark">Three things, done well</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <Card key={i} variant="glass" hoverEffect className="flex flex-col">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-4 ${f.accent}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-content-dark">{f.title}</h3>
                <p className="text-sm text-content-muted mt-2 leading-relaxed">{f.description}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Benefits */}
      <section id="benefits" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl p-8 sm:p-10 glass-panel border border-cream-warm shadow-glass">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {benefits.map((b, idx) => {
              const Icon = b.icon;
              return (
                <div key={idx} className="flex flex-col items-center text-center">
                  <div className="w-12 h-12 rounded-2xl bg-olive-deep text-cream-ivory flex items-center justify-center mb-4 shadow-sm">
                    <Icon className="w-6 h-6 text-cream-warm" />
                  </div>
                  <h4 className="text-base font-bold text-content-dark">{b.title}</h4>
                  <p className="text-sm text-content-muted mt-1.5">{b.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="rounded-3xl p-10 sm:p-12 bg-gradient-to-r from-olive-deep to-olive text-cream-ivory shadow-glass-lg relative overflow-hidden">
          <div className="relative z-10 flex flex-col items-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Ready when you are.
            </h2>
            <p className="text-sm sm:text-base text-cream-warm/90 mt-3 max-w-md">
              Free to start. About five minutes a day.
            </p>
            <Link href="/register" className="mt-7">
              <Button
                variant="secondary"
                size="lg"
                className="font-bold text-olive-deep gap-2 shadow-md hover:bg-white"
              >
                Create your account <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
