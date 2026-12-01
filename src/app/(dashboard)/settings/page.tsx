"use client";

import React, { useState } from "react";
import { Settings, Lock, Bell, Moon, Sun, Trash2, Shield } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export default function SettingsPage() {
  const { success, error } = useToast();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Preference Toggles
  const [dailyReminders, setDailyReminders] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);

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
        const data = await res.json();
        throw new Error(data.error || "Failed to update password");
      }

      success("Password Updated", "Your security credentials have been changed.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      error("Update Failed", err.message || "Could not change password.");
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-content-dark tracking-tight">
          Settings &amp; Preferences
        </h1>
        <p className="text-xs text-content-muted mt-1">
          Customize your experience, manage security, and set lifestyle notifications
        </p>
      </div>

      {/* Preferences Section */}
      <Card variant="glass" className="p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2 border-b border-cream-warm pb-3">
          <Bell className="w-5 h-5 text-olive-deep" />
          <h2 className="text-base font-bold text-content-dark">Notification Preferences</h2>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-content-dark">Daily Vibe Reminders</p>
              <p className="text-xs text-content-muted">
                Gentle reminders to log your mood and complete active daily habits
              </p>
            </div>
            <input
              type="checkbox"
              checked={dailyReminders}
              onChange={(e) => setDailyReminders(e.target.checked)}
              className="w-5 h-5 accent-olive cursor-pointer rounded"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-content-dark">Weekly Progress Digest</p>
              <p className="text-xs text-content-muted">
                Receive a weekly summary of your habit momentum and completed tasks
              </p>
            </div>
            <input
              type="checkbox"
              checked={weeklyDigest}
              onChange={(e) => setWeeklyDigest(e.target.checked)}
              className="w-5 h-5 accent-olive cursor-pointer rounded"
            />
          </div>
        </div>
      </Card>

      {/* Security: Password Change */}
      <Card variant="glass" className="p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2 border-b border-cream-warm pb-3">
          <Lock className="w-5 h-5 text-olive-deep" />
          <h2 className="text-base font-bold text-content-dark">Security &amp; Password</h2>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
          <Input
            label="Current Password"
            type="password"
            placeholder="••••••••"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />

          <Input
            label="New Password (min 8 characters)"
            type="password"
            placeholder="••••••••"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />

          <Input
            label="Confirm New Password"
            type="password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <div className="pt-2">
            <Button type="submit" isLoading={updatingPassword}>
              Update Password
            </Button>
          </div>
        </form>
      </Card>

      {/* Danger Zone */}
      <Card variant="glass" className="p-6 border-red-200 bg-red-50/20">
        <div className="flex items-center gap-2 text-red-700 mb-2">
          <Trash2 className="w-4 h-4" />
          <h3 className="text-sm font-bold">Danger Zone</h3>
        </div>
        <p className="text-xs text-content-muted leading-relaxed mb-4">
          Deleting your account permanently wipes all your habits, tasks, mood history, and journals. This action cannot be reversed.
        </p>
        <Button variant="danger" size="sm" onClick={() => alert("To delete your account, please contact support or confirm via email.")}>
          Delete Account
        </Button>
      </Card>
    </div>
  );
}
