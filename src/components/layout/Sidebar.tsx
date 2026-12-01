"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Sparkles,
  LayoutDashboard,
  CheckSquare,
  Smile,
  Flame,
  Trophy,
  BookOpen,
  Calendar,
  BarChart3,
  Award,
  User,
  Settings,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigationItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "My Tasks", href: "/tasks", icon: CheckSquare },
  { name: "Mood Tracker", href: "/mood", icon: Smile },
  { name: "Habit Tracker", href: "/habits", icon: Flame },
  { name: "Daily Challenges", href: "/challenges", icon: Trophy },
  { name: "Personal Journal", href: "/journal", icon: BookOpen },
  { name: "Calendar", href: "/calendar", icon: Calendar },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Achievements", href: "/achievements", icon: Award },
];

const secondaryNav = [
  { name: "User Profile", href: "/profile", icon: User },
  { name: "Settings", href: "/settings", icon: Settings },
];

interface SidebarProps {
  className?: string;
  onNavigate?: () => void;
}

export function Sidebar({ className, onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      router.push("/login");
    }
  };

  return (
    <aside
      className={cn(
        "w-64 flex flex-col h-screen sticky top-0 glass-panel border-r border-cream-warm/80 z-30 transition-all select-none",
        className
      )}
    >
      {/* Brand Header */}
      <div className="h-16 px-6 flex items-center gap-3 border-b border-cream-warm/60">
        <div className="w-9 h-9 rounded-xl bg-olive-deep text-cream-ivory flex items-center justify-center shadow-sm">
          <Sparkles className="w-5 h-5 text-cream-warm" />
        </div>
        <div className="flex flex-col">
          <span className="text-lg font-bold tracking-tight text-content-dark leading-tight">
            Daily <span className="text-olive">Vibe</span>
          </span>
          <span className="text-[10px] text-content-muted tracking-wider uppercase font-semibold">
            Mindful Living
          </span>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="flex-1 overflow-y-auto px-4 py-5 flex flex-col gap-6">
        <div>
          <span className="px-3 text-[11px] font-semibold tracking-wider text-content-muted uppercase block mb-2">
            Overview
          </span>
          <nav className="flex flex-col gap-1">
            {navigationItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group",
                    isActive
                      ? "bg-olive-deep text-cream-ivory shadow-sm font-semibold"
                      : "text-content-dark hover:bg-olive-sage/15 hover:text-olive-deep"
                  )}
                >
                  <Icon
                    className={cn(
                      "w-4 h-4 transition-transform group-hover:scale-110",
                      isActive ? "text-cream-warm" : "text-content-muted group-hover:text-olive"
                    )}
                  />
                  <span>{item.name}</span>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 ml-auto text-cream-warm/80" />}
                </Link>
              );
            })}
          </nav>
        </div>

        <div>
          <span className="px-3 text-[11px] font-semibold tracking-wider text-content-muted uppercase block mb-2">
            Preferences
          </span>
          <nav className="flex flex-col gap-1">
            {secondaryNav.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group",
                    isActive
                      ? "bg-olive-deep text-cream-ivory shadow-sm font-semibold"
                      : "text-content-dark hover:bg-olive-sage/15 hover:text-olive-deep"
                  )}
                >
                  <Icon
                    className={cn(
                      "w-4 h-4 transition-transform group-hover:scale-110",
                      isActive ? "text-cream-warm" : "text-content-muted group-hover:text-olive"
                    )}
                  />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Footer / Logout */}
      <div className="p-4 border-t border-cream-warm/60">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-content-muted hover:text-red-700 hover:bg-red-50/70 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
