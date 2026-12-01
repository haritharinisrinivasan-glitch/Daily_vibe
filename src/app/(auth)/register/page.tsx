"use client";

import React, { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { ArrowRight, CheckCircle2, Mail, Sparkles, User, XCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { PasswordStrengthMeter } from "@/components/auth/PasswordStrengthMeter";
import { AuthSuccessOverlay } from "@/components/auth/AuthSuccessOverlay";
import { useToast } from "@/components/ui/Toast";
import { getConfirmState, PASSWORD_MIN_LENGTH } from "@/lib/password";

const fieldMotion = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const router = useRouter();
  const { error } = useToast();
  const shake = useAnimationControls();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [welcome, setWelcome] = useState(false);

  const confirmState = useMemo(
    () => getConfirmState(password, confirmPassword),
    [password, confirmPassword]
  );

  const triggerShake = useCallback(() => {
    shake.start({
      x: [0, -10, 10, -7, 7, -3, 0],
      transition: { duration: 0.45, ease: "easeInOut" },
    });
  }, [shake]);

  const validate = () => {
    const next: Record<string, string> = {};

    if (!name.trim()) next.name = "Please tell us your name";
    else if (name.trim().length < 2) next.name = "Name must be at least 2 characters";

    if (!email.trim()) next.email = "Email is required";
    else if (!EMAIL_PATTERN.test(email.trim())) next.email = "Enter a valid email address";

    if (!password) next.password = "Password is required";
    else if (password.length < PASSWORD_MIN_LENGTH)
      next.password = `Use at least ${PASSWORD_MIN_LENGTH} characters`;

    if (!confirmPassword) next.confirmPassword = "Please retype your password";
    else if (password !== confirmPassword) next.confirmPassword = "Passwords do not match";

    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      triggerShake();
      error("Check your details", Object.values(nextErrors)[0]);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          confirmPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Registration failed");
      }

      setWelcome(true);
    } catch (err: any) {
      triggerShake();
      error("Registration Error", err.message || "Failed to create account.");
    } finally {
      setLoading(false);
    }
  };

  const finish = useCallback(() => {
    router.push("/dashboard");
    router.refresh();
  }, [router]);

  const clearError = (field: string) =>
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });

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
              variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } } }}
              className="text-center mb-6"
            >
              <motion.div variants={fieldMotion} className="mb-3 flex justify-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-olive-sage/40 bg-olive-sage/20 px-3 py-1 text-[11px] font-semibold text-olive-deep">
                  <Sparkles className="w-3 h-3" />
                  Start with +50 welcome points
                </span>
              </motion.div>
              <motion.h1
                variants={fieldMotion}
                className="text-2xl font-bold text-content-dark tracking-tight"
              >
                Create Account
              </motion.h1>
              <motion.p variants={fieldMotion} className="text-xs text-content-muted mt-1">
                Begin your journey toward peaceful productivity
              </motion.p>
            </motion.div>

            <motion.form
              onSubmit={handleSubmit}
              noValidate
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.12 } } }}
              className="space-y-4"
            >
              <motion.div variants={fieldMotion}>
                <Input
                  id="register-name"
                  label="Full Name"
                  type="text"
                  placeholder="Harit"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearError("name");
                  }}
                  icon={<User className="w-4 h-4" />}
                  error={errors.name}
                  autoComplete="name"
                  required
                />
              </motion.div>

              <motion.div variants={fieldMotion}>
                <Input
                  id="register-email"
                  label="Email Address"
                  type="email"
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearError("email");
                  }}
                  icon={<Mail className="w-4 h-4" />}
                  error={errors.email}
                  autoComplete="email"
                  required
                />
              </motion.div>

              <motion.div variants={fieldMotion} className="space-y-2">
                <PasswordInput
                  id="register-password"
                  label={`Password (min ${PASSWORD_MIN_LENGTH} characters)`}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearError("password");
                    clearError("confirmPassword");
                  }}
                  error={errors.password}
                  autoComplete="new-password"
                  required
                />
                <PasswordStrengthMeter password={password} />
              </motion.div>

              <motion.div variants={fieldMotion} className="space-y-2">
                <PasswordInput
                  id="register-confirm-password"
                  label="Confirm Password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    clearError("confirmPassword");
                  }}
                  error={errors.confirmPassword}
                  autoComplete="new-password"
                  required
                />

                <div className="min-h-[18px]" aria-live="polite">
                  <AnimatePresence mode="wait" initial={false}>
                    {confirmState === "match" && (
                      <motion.p
                        key="match"
                        initial={{ opacity: 0, y: -4, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -4, scale: 0.97 }}
                        transition={{ type: "spring", stiffness: 380, damping: 26 }}
                        className="flex items-center gap-1.5 text-[11px] font-semibold text-olive-deep"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Passwords match
                      </motion.p>
                    )}
                    {confirmState === "mismatch" && (
                      <motion.p
                        key="mismatch"
                        initial={{ opacity: 0, y: -4, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -4, scale: 0.97 }}
                        transition={{ type: "spring", stiffness: 380, damping: 26 }}
                        className="flex items-center gap-1.5 text-[11px] font-semibold text-red-600"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Passwords do not match yet
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>

              <motion.div variants={fieldMotion}>
                <Button
                  type="submit"
                  className="w-full mt-2 gap-2 font-semibold shadow-sm group"
                  isLoading={loading}
                >
                  Create Free Account
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Button>
              </motion.div>
            </motion.form>

            <div className="mt-6 pt-6 border-t border-cream-warm text-center text-xs text-content-muted">
              Already have an account?{" "}
              <Link href="/login" className="font-bold text-olive-deep hover:underline">
                Sign In
              </Link>
            </div>
          </Card>
        </motion.div>
      </motion.div>

      <AuthSuccessOverlay
        open={welcome}
        title={`Welcome${name.trim() ? `, ${name.trim().split(" ")[0]}` : ""}!`}
        subtitle="Your account is saved. Setting up your daily space…"
        badge="+50 welcome points"
        celebrate
        duration={2200}
        onDone={finish}
      />
    </>
  );
}
