"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { ArrowLeft, Mail, MailCheck, RefreshCw, Send } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

const RESEND_SECONDS = 60;

export default function ForgotPasswordPage() {
  const { success, error } = useToast();
  const shake = useAnimationControls();

  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [fieldError, setFieldError] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((s) => (s <= 1 ? 0 : s - 1)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const sendRequest = async (address: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: address.trim() }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send the reset link");

      setSubmitted(true);
      setCooldown(RESEND_SECONDS);
    } catch (err: any) {
      error("Request failed", err.message || "Could not send the reset link.");
      shake.start({
        x: [0, -9, 9, -6, 6, -3, 0],
        transition: { duration: 0.45, ease: "easeInOut" },
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setFieldError("Enter your account email");
      error("Missing email", "Please enter your registered email address.");
      return;
    }
    setFieldError("");
    await sendRequest(email);
  };

  return (
    <motion.div animate={shake}>
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 26 }}
      >
        <Card variant="glass" className="p-8 shadow-glass-lg border border-cream-warm">
          <AnimatePresence mode="wait" initial={false}>
            {submitted ? (
              <motion.div
                key="sent"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="text-center"
              >
                <div className="relative mx-auto mb-5 flex h-16 w-16 items-center justify-center">
                  <motion.span
                    className="absolute inset-0 rounded-full bg-olive-sage/25"
                    animate={{ scale: [1, 1.3, 1], opacity: [0.7, 0.2, 0.7] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <motion.span
                    initial={{ scale: 0.7, rotate: -10 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 14 }}
                    className="relative flex h-14 w-14 items-center justify-center rounded-full bg-olive-deep text-cream-ivory"
                  >
                    <MailCheck className="h-6 w-6 text-cream-warm" />
                  </motion.span>
                </div>

                <h1 className="text-xl font-bold tracking-tight text-content-dark">
                  Check your inbox
                </h1>
                <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-content-muted">
                  If <strong className="font-semibold text-content-dark">{email}</strong> matches an
                  account, a reset link is on its way. It expires in 30 minutes.
                </p>

                <div className="mt-5 flex items-center justify-center gap-1.5 rounded-xl border border-cream-warm bg-cream-soft/70 px-3 py-2 text-[11px] text-content-muted">
                  <Mail className="h-3.5 w-3.5" />
                  Nothing yet? Give it a minute, then check spam.
                </div>

                <div className="mt-6 space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full gap-1.5"
                    onClick={() => sendRequest(email)}
                    disabled={loading || cooldown > 0}
                  >
                    <RefreshCw className={loading ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"} />
                    {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend link"}
                  </Button>

                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setEmail("");
                      setFieldError("");
                    }}
                    className="w-full text-[11px] font-semibold text-content-muted transition-colors hover:text-content-dark"
                  >
                    Use a different email
                  </button>
                </div>

                <div className="mt-6 border-t border-cream-warm pt-5">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 text-xs text-content-muted hover:text-content-dark"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
                  </Link>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                <div className="text-center mb-6">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18 }}
                    className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-olive-sage/20 text-olive-deep"
                  >
                    <Send className="h-5 w-5" />
                  </motion.div>
                  <h1 className="text-2xl font-bold text-content-dark tracking-tight">
                    Reset Password
                  </h1>
                  <p className="text-xs text-content-muted mt-1">
                    Enter your email and we&apos;ll send you a secure link
                  </p>
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <Input
                    id="forgot-email"
                    label="Account Email"
                    type="email"
                    placeholder="your.email@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setFieldError("");
                    }}
                    icon={<Mail className="w-4 h-4" />}
                    error={fieldError || undefined}
                    autoComplete="email"
                    required
                  />

                  <Button
                    type="submit"
                    className="w-full mt-2 gap-2 font-semibold shadow-sm group"
                    isLoading={loading}
                  >
                    Send Recovery Link
                    <Send className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Button>

                  <div className="pt-2 text-center">
                    <Link
                      href="/login"
                      className="inline-flex items-center gap-1.5 text-xs text-content-muted hover:text-content-dark"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
                    </Link>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </motion.div>
    </motion.div>
  );
}
