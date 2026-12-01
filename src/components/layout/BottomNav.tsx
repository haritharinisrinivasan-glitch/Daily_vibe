"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CheckSquare,
  Smile,
  Flame,
  BookOpen,
  Calendar,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";

const primaryMobileNav = [
  { name: "Home", href: "/dashboard", icon: LayoutDashboard },
  { name: "Tasks", href: "/tasks", icon: CheckSquare },
  { name: "Habits", href: "/habits", icon: Flame },
  { name: "Mood", href: "/mood", icon: Smile },
  { name: "Journal", href: "/journal", icon: BookOpen },
  { name: "Profile", href: "/profile", icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass-dropdown border-t border-cream-warm px-2 py-2 flex items-center justify-around shadow-lg">
      {primaryMobileNav.map((item) => {
        const isActive = pathname === item.href;
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-150 min-w-[50px]",
              isActive
                ? "text-olive-deep font-bold"
                : "text-content-muted hover:text-content-dark"
            )}
          >
            <Icon
              className={cn(
                "w-5 h-5 transition-transform",
                isActive ? "text-olive-deep scale-110" : "text-content-muted"
              )}
            />
            <span className="text-[10px] mt-1 font-medium">{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
