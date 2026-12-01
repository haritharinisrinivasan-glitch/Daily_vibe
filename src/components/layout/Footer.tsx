import React from "react";
import Link from "next/link";
import { Sparkles, Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-cream-warm bg-[#F2EFE5]/80 py-12 px-4 sm:px-6 lg:px-8 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-olive-deep text-cream-ivory flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-cream-warm" />
          </div>
          <span className="text-lg font-bold tracking-tight text-content-dark">
            Daily <span className="text-olive">Vibe</span>
          </span>
        </div>

        <div className="flex flex-wrap justify-center gap-6 text-xs text-content-muted">
          <Link href="/about" className="hover:text-olive-deep transition-colors">
            About Us
          </Link>
          <Link href="/privacy" className="hover:text-olive-deep transition-colors">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:text-olive-deep transition-colors">
            Terms of Service
          </Link>
          <Link href="/login" className="hover:text-olive-deep transition-colors">
            Sign In
          </Link>
        </div>

        <div className="text-xs text-content-muted text-center md:text-right">
          <p>© {new Date().getFullYear()} Daily Vibe. All rights reserved.</p>
          <p className="mt-1 flex items-center justify-center md:justify-end gap-1">
            Crafted for mindful productivity &amp; daily rhythm.
          </p>
        </div>
      </div>
    </footer>
  );
}
