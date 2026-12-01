"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, Menu, X, ArrowRight, ShieldCheck, Heart } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-cream-warm/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-olive-deep text-cream-ivory flex items-center justify-center shadow-sm group-hover:bg-olive transition-colors">
            <Sparkles className="w-5 h-5 text-cream-warm" />
          </div>
          <span className="text-xl font-bold tracking-tight text-content-dark">
            Daily <span className="text-olive">Vibe</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-content-muted">
          <Link href="/about" className="hover:text-olive-deep transition-colors">
            About
          </Link>
          <a href="#features" className="hover:text-olive-deep transition-colors">
            Features
          </a>
          <a href="#benefits" className="hover:text-olive-deep transition-colors">
            Benefits
          </a>
          <Link href="/privacy" className="hover:text-olive-deep transition-colors">
            Privacy
          </Link>
        </nav>

        {/* Action Buttons */}
        <div className="hidden md:flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" size="sm">
              Sign In
            </Button>
          </Link>
          <Link href="/register">
            <Button variant="primary" size="sm" className="gap-1.5">
              Get Started <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-content-dark hover:text-olive"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-dropdown border-b border-cream-warm px-4 pt-3 pb-6 flex flex-col gap-4 animate-in slide-in-from-top-2">
          <nav className="flex flex-col gap-3 text-sm font-medium text-content-muted">
            <Link
              href="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 hover:text-olive-deep"
            >
              About
            </Link>
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 hover:text-olive-deep"
            >
              Features
            </a>
            <a
              href="#benefits"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 hover:text-olive-deep"
            >
              Benefits
            </a>
            <Link
              href="/privacy"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 hover:text-olive-deep"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 hover:text-olive-deep"
            >
              Terms
            </Link>
          </nav>
          <div className="flex flex-col gap-2 pt-2 border-t border-cream-warm">
            <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="outline" size="sm" className="w-full">
                Sign In
              </Button>
            </Link>
            <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="primary" size="sm" className="w-full gap-1.5">
                Get Started <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
