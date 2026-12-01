import React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { AuthAmbience } from "@/components/auth/AuthAmbience";
import { AuthHighlights } from "@/components/auth/AuthHighlights";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-12 bg-cream-ivory text-content-dark relative overflow-hidden">
      {/* Pointer-reactive ambient lighting */}
      <AuthAmbience />

      {/* Brand Header */}
      <div className="relative z-10 mb-8 text-center flex flex-col items-center">
        <Link href="/" className="inline-flex items-center gap-2.5 mb-2 group">
          <div className="w-10 h-10 rounded-2xl bg-olive-deep text-cream-ivory flex items-center justify-center shadow-md group-hover:bg-olive transition-colors">
            <Sparkles className="w-5 h-5 text-cream-warm" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-content-dark">
            Daily <span className="text-olive">Vibe</span>
          </span>
        </Link>
        <p className="text-xs text-content-muted">
          Your mindful daily productivity sanctuary
        </p>
      </div>

      {/* Auth Card Container */}
      <div className="relative z-10 w-full max-w-md">{children}</div>

      <AuthHighlights />
    </div>
  );
}
