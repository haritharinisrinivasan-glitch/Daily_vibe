"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useAnimationControls } from "framer-motion";
import { ArrowRight, Mail } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { AuthSuccessOverlay } from "@/components/auth/AuthSuccessOverlay";
import { useToast } from "@/components/ui/Toast";

const fieldMotion = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

export default function LoginPage() {
  const router = useRouter();
  const { error } = useToast();
  const shake = useAnimationControls();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [displayName, setDisplayName] = useState("");

  const triggerShake = useCallback(() => {
    shake.start({
      x: [0, -10, 10, -7, 7, -3, 0],
      transition: { duration: 0.45, ease: "easeInOut" },
    });
  }, [shake]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const nextErrors: Record<string, string> = {};
    if (!email.trim()) nextErrors.email = "Email is required";
    if (!password) nextErrors.password = "Password is required";

    setFieldErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      triggerShake();
      error("Missing fields", "Please provide both email and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      setDisplayName(data.user?.name || email.trim().split("@")[0]);
      setSignedIn(true);
    } catch (err: any) {
      triggerShake();
      error("Authentication Failed", err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  const finish = useCallback(() => {
    // Middleware sends protected pages here as /login?next=/tasks
    const requested = new URLSearchParams(window.location.search).get("next");
    const target =
      requested && requested.startsWith("/") && !requested.startsWith("//")
        ? requested
        : "/dashboard";
    router.push(target);
    router.refresh();
  }, [router]);

  return (
    <>
      <motion.div animate={shake}>
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 26 }}
        >
          <Card variant="glass" className="p-8 shadow-glass-lg border border-cream-warm">
            <motion.div
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } } }}
              className="text-center mb-6"
            >
              <motion.h1
                variants={fieldMotion}
                className="text-2xl font-bold text-content-dark tracking-tight"
              >
                Welcome Back
              </motion.h1>
              <motion.p variants={fieldMotion} className="text-xs text-content-muted mt-1">
                Sign in to access your habits, tasks and daily vibe
              </motion.p>
            </motion.div>

            <motion.form
              onSubmit={handleSubmit}
              noValidate
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.12 } } }}
              className="space-y-4"
            >
              <motion.div variants={fieldMotion}>
                <Input
                  id="login-email"
                  label="Email Address"
                  type="email"
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, email: "" }));
                  }}
                  icon={<Mail className="w-4 h-4" />}
                  error={fieldErrors.email || undefined}
                  autoComplete="email"
                  required
                />
              </motion.div>

              <motion.div variants={fieldMotion}>
                <PasswordInput
                  id="login-password"
                  label="Password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, password: "" }));
                  }}
                  error={fieldErrors.password || undefined}
                  autoComplete="current-password"
                  required
                />
                <div className="flex justify-end mt-1.5">
                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-olive hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
              </motion.div>

              <motion.div variants={fieldMotion}>
                <Button
                  type="submit"
                  className="w-full mt-2 gap-2 font-semibold shadow-sm group"
                  isLoading={loading}
                >
                  Sign In
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Button>
              </motion.div>
            </motion.form>

            <div className="mt-6 pt-6 border-t border-cream-warm text-center text-xs text-content-muted">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="font-bold text-olive-deep hover:underline">
                Create one now
              </Link>
            </div>
          </Card>
        </motion.div>
      </motion.div>

      <AuthSuccessOverlay
        open={signedIn}
        title={`Welcome back${displayName ? `, ${displayName.split(" ")[0]}` : ""}!`}
        subtitle="Your space is ready — let's pick up where you left off."
        duration={1500}
        onDone={finish}
      />
    </>
  );
}
