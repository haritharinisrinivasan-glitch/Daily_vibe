"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Flame, Bell, User as UserIcon, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { getGreeting, formatDate } from "@/lib/utils";
import { IUser } from "@/types";

interface TopbarProps {
  user?: Partial<IUser> | null;
  onOpenMobileMenu?: () => void;
}

export function Topbar({ user, onOpenMobileMenu }: TopbarProps) {
  const [greeting, setGreeting] = useState("Welcome");
  const [todayString, setTodayString] = useState("");

  useEffect(() => {
    setGreeting(getGreeting());
    const now = new Date();
    setTodayString(
      now.toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
      })
    );
  }, []);

  return (
    <header className="h-16 px-4 sm:px-8 glass-panel border-b border-cream-warm/80 sticky top-0 z-20 flex items-center justify-between">
      {/* Left: Greeting & Date */}
      <div className="flex items-center gap-4">
        {onOpenMobileMenu && (
          <button
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 rounded-xl text-content-dark hover:bg-cream-warm"
            aria-label="Open mobile menu"
          >
            <Sparkles className="w-5 h-5 text-olive-deep" />
          </button>
        )}
        <div>
          <h2 className="text-base sm:text-lg font-bold text-content-dark tracking-tight">
            {greeting}, {user?.name || "Friend"}
          </h2>
          <p className="text-xs text-content-muted font-medium">{todayString}</p>
        </div>
      </div>

      {/* Right: Gamified Stats & Profile Pill */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Streak Pill */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cream-warm border border-olive-sage/30 text-content-dark text-xs font-semibold shadow-subtle">
          <Flame className="w-4 h-4 text-amber-600 fill-amber-500 animate-pulse" />
          <span>{user?.streakCount || 0}d streak</span>
        </div>

        {/* Points Pill */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-olive-sage/20 border border-olive-sage/40 text-olive-deep text-xs font-bold shadow-subtle">
          <Sparkles className="w-3.5 h-3.5 text-olive" />
          <span>{user?.points || 0} pts</span>
        </div>

        {/* Avatar Profile Link */}
        <Link
          href="/profile"
          className="flex items-center gap-2 p-1 rounded-full hover:ring-2 hover:ring-olive-sage/50 transition-all"
        >
          {user?.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.name || "Avatar"}
              className="w-9 h-9 rounded-full object-cover border border-olive-sage"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-olive-deep text-cream-ivory flex items-center justify-center font-bold text-xs shadow-sm">
              {user?.name ? user.name[0].toUpperCase() : <UserIcon className="w-4 h-4" />}
            </div>
          )}
        </Link>
      </div>
    </header>
  );
}
