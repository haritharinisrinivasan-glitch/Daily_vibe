"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Bell, Trash2, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";

export default function SettingsPage() {
  const { success, error } = useToast();
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Preferences are persisted to the profile, not just local state.
  const [dailyReminders, setDailyReminders] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [loadingPrefs, setLoadingPrefs] = useState(true);
  const [savingPref, setSavingPref] = useState<"reminders" | "digest" | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        const res = await fetch("/api/profile");
        if (!res.ok) return;
        const json = await res.json();
        if (cancelled) return;
        setDailyReminders(json.user?.preferences?.reminderNotifications ?? true);
        setWeeklyDigest(json.user?.preferences?.weeklyDigest ?? false);
      } catch (err) {
        console.error("Failed to load preferences", err);
      } finally {
        if (!cancelled) setLoadingPrefs(false);
      }
    }

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, []);

  async function savePreference(
    key: "reminderNotifications" | "weeklyDigest",
    value: boolean,
    which: "reminders" | "digest"
  ) {
    setSavingPref(which);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferences: { [key]: value } }),
      });
      if (!res.ok) throw new Error("Failed to save preference");
      success("Saved", "Your preference has been updated.");
    } catch (err: any) {
      error("Could not save", err.message || "Please try again.");
      // Revert the optimistic toggle
      if (which === "reminders") setDailyReminders(!value);
      else setWeeklyDigest(!value);
    } finally {
      setSavingPref(null);
    }
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      error("Missing fields", "Please provide your current and new password.");
      return;
    }
    if (newPassword.length < 8) {
      error("Too short", "New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      error("Mismatch", "New password and confirmation do not match.");
      return;
    }

    setUpdatingPassword(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to update password");
      }

      success("Password updated", "Use your new password next time you sign in.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      error("Update failed", err.message || "Could not change password.");
    } finally {
      setUpdatingPassword(false);
    }
  };

  async function handleDeleteAccount() {
    if (deleteConfirm.trim().toUpperCase() !== "DELETE") {
      error("Confirmation required", 'Type DELETE to confirm.');
      return;
    }

    setDeleting(true);
    try {
      const res = await fetch("/api/profile", { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Could not delete your account");
      }
      router.push("/");
      router.refresh();
    } catch (err: any) {
      error("Delete failed", err.message || "Please try again.");
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-content-dark tracking-tight">
          Settings
        </h1>
        <p className="text-xs text-content-muted mt-1">
          Preferences, security and account.
        </p>
      </div>

      {/* Preferences */}
      <Card variant="glass" className="p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2 border-b border-cream-warm pb-3">
          <Bell className="w-5 h-5 text-olive-deep" />
          <h2 className="text-base font-bold text-content-dark">Notifications</h2>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-content-dark">Daily reminders</p>
              <p className="text-xs text-content-muted">
                Nudge me to log my mood and tick today&apos;s habits.
              </p>
            </div>
            <label className="flex items-center gap-2 shrink-0">
              {savingPref === "reminders" && (
                <Loader2 className="w-4 h-4 animate-spin text-content-muted" />
              )}
              <input
                type="checkbox"
                checked={dailyReminders}
                disabled={loadingPrefs || savingPref === "reminders"}
                onChange={(e) => {
                  setDailyReminders(e.target.checked);
                  savePreference("reminderNotifications", e.target.checked, "reminders");
                }}
                className="w-5 h-5 accent-olive cursor-pointer rounded"
              />
            </label>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-content-dark">Weekly digest</p>
              <p className="text-xs text-content-muted">
                A short weekly summary of your progress.
              </p>
            </div>
            <label className="flex items-center gap-2 shrink-0">
              {savingPref === "digest" && (
                <Loader2 className="w-4 h-4 animate-spin text-content-muted" />
              )}
              <input
                type="checkbox"
                checked={weeklyDigest}
                disabled={loadingPrefs || savingPref === "digest"}
                onChange={(e) => {
                  setWeeklyDigest(e.target.checked);
                  savePreference("weeklyDigest", e.target.checked, "digest");
                }}
                className="w-5 h-5 accent-olive cursor-pointer rounded"
              />
            </label>
          </div>
        </div>
      </Card>

      {/* Security */}
      <Card variant="glass" className="p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2 border-b border-cream-warm pb-3">
          <Lock className="w-5 h-5 text-olive-deep" />
          <h2 className="text-base font-bold text-content-dark">Password</h2>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
          <Input
            label="Current password"
            type="password"
            placeholder="••••••••"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />

          <Input
            label="New password (min 8 characters)"
            type="password"
            placeholder="••••••••"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />

          <Input
            label="Confirm new password"
            type="password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <div className="pt-2">
            <Button type="submit" isLoading={updatingPassword}>
              Update password
            </Button>
          </div>
        </form>
      </Card>

      {/* Danger zone */}
      <Card variant="glass" className="p-6 border-red-200 bg-red-50/20">
        <div className="flex items-center gap-2 text-red-700 mb-2">
          <Trash2 className="w-4 h-4" />
          <h3 className="text-sm font-bold">Delete account</h3>
        </div>
        <p className="text-xs text-content-muted leading-relaxed mb-4">
          This permanently deletes your tasks, habits, mood history, journal entries and
          achievements. It cannot be undone.
        </p>
        <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
          Delete my account
        </Button>
      </Card>

      <Modal
        isOpen={deleteOpen}
        onClose={() => {
          if (!deleting) {
            setDeleteOpen(false);
            setDeleteConfirm("");
          }
        }}
        title="Delete your account?"
        description="Everything you've logged will be removed permanently."
      >
        <div className="space-y-4">
          <p className="text-sm text-content-muted">
            Type <span className="font-bold text-content-dark">DELETE</span> to confirm.
          </p>
          <Input
            value={deleteConfirm}
            onChange={(e) => setDeleteConfirm(e.target.value)}
            placeholder="DELETE"
            autoFocus
          />
          <div className="flex gap-3 pt-1">
            <Button
              variant="danger"
              onClick={handleDeleteAccount}
              isLoading={deleting}
              className="flex-1"
            >
              Delete permanently
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setDeleteOpen(false);
                setDeleteConfirm("");
              }}
              disabled={deleting}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
