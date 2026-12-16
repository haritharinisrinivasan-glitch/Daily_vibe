"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { BottomNav } from "@/components/layout/BottomNav";
import { IUser } from "@/types";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<Partial<IUser> | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Fetch logged in user profile summary
    async function loadUser() {
      try {
        const res = await fetch("/api/profile");
        // Middleware already gates these routes; this covers a cookie whose
        // user was deleted elsewhere, and any edge case where it slipped
        // through. Clear the cookie first, otherwise /login would bounce the
        // still-signed JWT straight back to /dashboard.
        if (res.status === 401 || res.status === 404) {
          await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
          router.replace("/login");
          router.refresh();
          return;
        }
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        }
      } catch (err) {
        console.error("Failed to fetch user session", err);
      }
    }
    loadUser();
  }, [router]);

  return (
    <div className="min-h-screen flex bg-cream-ivory text-content-dark relative overflow-x-hidden">
      {/* Background ambient decorative shapes */}
      <div className="bg-ambient-orb-1 -top-24 -left-24" />
      <div className="bg-ambient-orb-2 top-1/2 -right-32" />

      {/* Desktop Sidebar */}
      <Sidebar className="hidden md:flex flex-shrink-0" />

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-content-dark/30 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <Sidebar
            className="relative z-10 w-72 h-full shadow-2xl"
            onNavigate={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-8 relative z-10">
        <Topbar
          user={user}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
