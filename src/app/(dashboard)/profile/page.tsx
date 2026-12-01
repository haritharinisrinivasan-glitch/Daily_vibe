"use client";

import React, { useState, useEffect } from "react";
import { User, Mail, Calendar, Upload, Shield, Trophy, Flame } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { IUser } from "@/types";

export default function ProfilePage() {
  const { success, error } = useToast();
  const [user, setUser] = useState<Partial<IUser> | null>(null);
  const [name, setName] = useState("");
  const [timezone, setTimezone] = useState("UTC");
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/profile");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setName(data.user?.name || "");
        setTimezone(data.user?.preferences?.timezone || "UTC");
      }
    } catch (err) {
      console.error("Failed to load profile", err);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, timezone }),
      });

      if (!res.ok) throw new Error("Failed to update profile");
      const data = await res.json();
      setUser(data.user);
      success("Profile Updated", "Your profile details have been saved.");
    } catch (err: any) {
      error("Error", err.message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      error("Invalid File", "Please choose an image file (JPEG, PNG, WebP).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      error("File Too Large", "Profile avatar must be under 5MB.");
      return;
    }

    setUploadingAvatar(true);
    try {
      // 1. Request signature from backend
      const signRes = await fetch("/api/uploads/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder: "avatars" }),
      });

      if (!signRes.ok) throw new Error("Could not acquire upload credentials");
      const { timestamp, signature, apiKey, cloudName, folder } = await signRes.json();

      // 2. Upload to Cloudinary
      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", apiKey);
      formData.append("timestamp", timestamp.toString());
      formData.append("signature", signature);
      formData.append("folder", folder);

      const cloudRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: formData }
      );

      if (!cloudRes.ok) throw new Error("Cloudinary upload failed");
      const cloudData = await cloudRes.json();

      // 3. Save to profile
      const updateRes = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          avatarUrl: cloudData.secure_url,
          avatarPublicId: cloudData.public_id,
        }),
      });

      if (!updateRes.ok) throw new Error("Failed to link avatar to profile");
      const updatedUser = await updateRes.json();
      setUser(updatedUser.user);
      success("Avatar Updated", "Your new profile picture is active!");
    } catch (err: any) {
      error("Upload Failed", err.message || "Failed to update avatar.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-content-dark tracking-tight">
          User Profile
        </h1>
        <p className="text-xs text-content-muted mt-1">
          Manage your personal details, avatar, and account statistics
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card variant="glass" className="p-6 text-center flex flex-col items-center">
          <div className="relative group mb-4">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user?.name || "Profile"}
                className="w-24 h-24 rounded-full object-cover border-2 border-olive shadow-md"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-olive-deep text-cream-ivory flex items-center justify-center font-bold text-3xl shadow-md">
                {user?.name ? user.name[0].toUpperCase() : <User className="w-10 h-10" />}
              </div>
            )}

            <label className="absolute bottom-0 right-0 p-2 rounded-full bg-olive-deep text-cream-ivory hover:bg-olive transition-colors cursor-pointer shadow-md">
              <Upload className="w-3.5 h-3.5" />
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                disabled={uploadingAvatar}
                className="hidden"
              />
            </label>
          </div>

          <h3 className="text-lg font-bold text-content-dark">{user?.name || "Member"}</h3>
          <p className="text-xs text-content-muted mt-0.5">{user?.email}</p>

          <div className="flex gap-2 mt-4">
            <Badge variant="sage">
              <Flame className="w-3 h-3 text-amber-600 mr-1" /> {user?.streakCount || 0}d streak
            </Badge>
            <Badge variant="amber">
              <Trophy className="w-3 h-3 text-amber-700 mr-1" /> {user?.points || 0} pts
            </Badge>
          </div>
        </Card>

        {/* Profile Form */}
        <Card variant="glass" className="md:col-span-2 p-6 sm:p-8">
          <h3 className="text-base font-bold text-content-dark mb-4">Account Information</h3>
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <Input
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              icon={<User className="w-4 h-4" />}
              required
            />

            <Input
              label="Email Address"
              value={user?.email || ""}
              disabled
              icon={<Mail className="w-4 h-4" />}
              helperText="Email cannot be changed directly."
            />

            <div>
              <label className="text-xs font-semibold text-content-dark tracking-wide block mb-1.5">
                Preferred Timezone (for accurate streak calculations)
              </label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full text-xs font-medium rounded-xl bg-white/70 border border-cream-warm px-3.5 py-2.5 text-content-dark focus:outline-none focus:ring-2 focus:ring-olive-sage/60"
              >
                <option value="UTC">UTC (Universal Coordinated Time)</option>
                <option value="America/New_York">America/New_York (EST/EDT)</option>
                <option value="America/Chicago">America/Chicago (CST/CDT)</option>
                <option value="America/Los_Angeles">America/Los_Angeles (PST/PDT)</option>
                <option value="Europe/London">Europe/London (GMT/BST)</option>
                <option value="Europe/Paris">Europe/Paris (CET)</option>
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="Asia/Tokyo">Asia/Tokyo (JST)</option>
                <option value="Australia/Sydney">Australia/Sydney (AEST)</option>
              </select>
            </div>

            <div className="pt-4 border-t border-cream-warm flex justify-end">
              <Button type="submit" isLoading={saving}>
                Save Profile Changes
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
