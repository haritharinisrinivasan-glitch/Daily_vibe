"use client";

import React, { Suspense, useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { ArrowRight, CheckCircle2, KeyRound, Link2Off, XCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { PasswordStrengthMeter } from "@/components/auth/PasswordStrengthMeter";
import { AuthSuccessOverlay } from "@/components/auth/AuthSuccessOverlay";
import { useToast } from "@/components/ui/Toast";
import { getConfirmState, PASSWORD_MIN_LENGTH } from "@/lib/password";

function InvalidLink({ title, message }: { title: string; message: string }) {
  return (
    <div className="text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <Link2Off className="h-5 w-5" />
      </div>
      <h1 className="text-lg font-extrabold text-content-dark">{title}</h1>
      <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-content-muted">
        {message}
      </p>
      <div className="mt-6 space-y-2">
        <Link href="/forgot-password">
          <Button size="sm" className="w-full">
            Request a new link
          </Button>
        </Link>
        <Link
          href="/login"
          className="block text-[11px] font-semibold text-content-muted hover:text-content-dark"
        >
          Back to sign in
        </Link>
      </div>
    </div>
  );
}

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { error } = useToast();
  const shake = useAnimationControls();

  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [linkInvalid, setLinkInvalid] = useState(false);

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

  const finish = useCallback(() => {
    router.push("/dashboard");
    router.refresh();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const nextErrors: Record<string, string> = {};
    if (!password) nextErrors.password = "Choose a new password";
    else if (password.length < PASSWORD_MIN_LENGTH)
      nextErrors.password = `Use at least ${PASSWORD_MIN_LENGTH} characters`;
    if (!confirmPassword) nextErrors.confirmPassword = "Retype your new password";
    else if (password !== confirmPassword)
      nextErrors.confirmPassword = "Passwords do not match";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      triggerShake();
      error("Check the form", Object.values(nextErrors)[0]);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (/invalid or has expired/i.test(data.error || "")) {
          setLinkInvalid(true);
          return;
        }
        throw new Error(data.error || "Could not reset your password");
      }

      setDone(true);
    } catch (err: any) {
      triggerShake();
      error("Reset failed", err.message || "Could not reset your password.");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <Card variant="glass" className="p-8 shadow-glass-lg border border-cream-warm">
        <InvalidLink
          title="This link looks incomplete"
          message="The reset link is missing its secure token. Request a fresh one and try again."
        />
      </Card>
    );
  }

  if (linkInvalid) {
    return (
      <Card variant="glass" className="p-8 shadow-glass-lg border border-cream-warm">
        <InvalidLink
          title="Link expired"
          message="Reset links last 30 minutes and can only be used once. Request a new one to continue."
        />
      </Card>
    );
  }

  return (
    <>
      <motion.div animate={shake}>
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 26 }}
        >
          <Card variant="glass" className="p-8 shadow-glass-lg border border-cream-warm">
            <motion.div
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.07 } } }}
              className="text-center mb-6"
            >
              <motion.div
                variants={{ hidden: { opacity: 0, scale: 0.8 }, show: { opacity: 1, scale: 1 } }}
                className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-olive-sage/20 text-olive-deep"
              >
                <KeyRound className="h-5 w-5" />
              </motion.div>
              <motion.h1
                variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}
                className="text-2xl font-bold tracking-tight text-content-dark"
              >
                Set a new password
              </motion.h1>
              <motion.p
                variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}
                className="mt-1 text-xs text-content-muted"
              >
                Pick something strong — you&apos;ll be signed in right after.
              </motion.p>
            </motion.div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="space-y-2">
                <PasswordInput
                  id="reset-password"
                  label={`New password (min ${PASSWORD_MIN_LENGTH} characters)`}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors({});
                  }}
                  error={errors.password}
                  autoComplete="new-password"
                  required
                />
                <PasswordStrengthMeter password={password} />
              </div>

              <div className="space-y-2">
                <PasswordInput
                  id="reset-confirm-password"
                  label="Confirm new password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setErrors((prev) => ({ ...prev, confirmPassword: "" }));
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
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="flex items-center gap-1.5 text-[11px] font-semibold text-olive-deep"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Passwords match
                      </motion.p>
                    )}
                    {confirmState === "mismatch" && (
                      <motion.p
                        key="mismatch"
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="flex items-center gap-1.5 text-[11px] font-semibold text-red-600"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Passwords do not match yet
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <Button type="submit" className="w-full mt-2 gap-2 font-semibold group" isLoading={loading}>
                Update password
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Button>

              <div className="pt-1 text-center">
                <Link
                  href="/login"
                  className="text-[11px] font-semibold text-content-muted hover:text-content-dark"
                >
                  Back to sign in
                </Link>
              </div>
            </form>
          </Card>
        </motion.div>
      </motion.div>

      <AuthSuccessOverlay
        open={done}
        title="Password updated"
        subtitle="You're signed in. Taking you to your dashboard…"
        celebrate
        duration={1800}
        onDone={finish}
      />
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <Card variant="glass" className="p-8 shadow-glass-lg border border-cream-warm">
          <div className="space-y-3">
            <div className="mx-auto h-11 w-11 animate-pulse rounded-2xl bg-cream-warm" />
            <div className="mx-auto h-4 w-40 animate-pulse rounded bg-cream-warm" />
            <div className="h-10 animate-pulse rounded-xl bg-cream-warm/70" />
            <div className="h-10 animate-pulse rounded-xl bg-cream-warm/70" />
          </div>
        </Card>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
