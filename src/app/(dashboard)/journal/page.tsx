"use client";

import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Plus,
  Search,
  Image as ImageIcon,
  Tag,
  Trash2,
  Edit2,
  Calendar,
  Lock,
  Upload,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { announceAchievements } from "@/lib/celebrate";
import { IJournal, IJournalImage } from "@/types";

export default function JournalPage() {
  const { success, error, toast } = useToast();
  const [entries, setEntries] = useState<IJournal[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string>("all");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<IJournal | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [images, setImages] = useState<IJournalImage[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    fetchEntries();
  }, []);

  const fetchEntries = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/journal");
      if (res.ok) {
        const data = await res.json();
        setEntries(data.entries || []);
      }
    } catch (err) {
      console.error("Failed to load journal entries", err);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingEntry(null);
    setTitle("");
    setContent("");
    setTagsInput("");
    setImages([]);
    setIsModalOpen(true);
  };

  const openEditModal = (entry: IJournal) => {
    setEditingEntry(entry);
    setTitle(entry.title);
    setContent(entry.content);
    setTagsInput(entry.tags ? entry.tags.join(", ") : "");
    setImages(entry.images || []);
    setIsModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      error("Invalid File", "Please select a valid image file (JPEG, PNG, WebP).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      error("File Too Large", "Images must be smaller than 5MB.");
      return;
    }

    setUploadingImage(true);
    try {
      // 1. Request signature from backend
      const signRes = await fetch("/api/uploads/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder: "journal" }),
      });

      if (!signRes.ok) throw new Error("Could not acquire upload credentials");
      const { timestamp, signature, apiKey, cloudName, folder } = await signRes.json();

      // 2. Direct upload to Cloudinary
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

      setImages((prev) => [
        ...prev,
        { url: cloudData.secure_url, publicId: cloudData.public_id },
      ]);
      success("Image Uploaded", "Image successfully attached to your journal.");
    } catch (err: any) {
      error("Upload Failed", err.message || "Failed to upload image.");
    } finally {
      setUploadingImage(false);
    }
  };

  const removeImage = (publicId: string) => {
    setImages((prev) => prev.filter((img) => img.publicId !== publicId));
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      error("Missing fields", "Please provide a title and journal content.");
      return;
    }

    setSubmitting(true);
    try {
      const parsedTags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        title,
        content,
        tags: parsedTags,
        images,
      };

      if (editingEntry) {
        const res = await fetch(`/api/journal/${editingEntry._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to update entry");
        const updated = await res.json();
        setEntries((prev) =>
          prev.map((e) => (e._id === editingEntry._id ? updated.entry : e))
        );
        success("Journal Updated");
      } else {
        const res = await fetch("/api/journal", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to create entry");
        const created = await res.json();
        setEntries((prev) => [created.entry, ...prev]);
        success("Journal Saved! (+20 pts)", "Your thoughts are preserved in your private sanctuary.");
        announceAchievements(created.unlockedAchievements, toast);
      }
      setIsModalOpen(false);
    } catch (err: any) {
      error("Save Error", err.message || "Could not save journal entry.");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteEntry = async (id: string) => {
    if (!confirm("Are you sure you want to delete this journal entry?")) return;
    try {
      setEntries((prev) => prev.filter((e) => e._id !== id));
      const res = await fetch(`/api/journal/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete entry");
      success("Entry Removed");
    } catch (err) {
      error("Error", "Could not delete entry.");
      fetchEntries();
    }
  };

  // Collect all unique tags for filtering
  const allTags = Array.from(
    new Set(entries.flatMap((e) => e.tags || []))
  );

  const filteredEntries = entries.filter((e) => {
    const matchesSearch =
      e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag =
      selectedTag === "all" ? true : (e.tags || []).includes(selectedTag);
    return matchesSearch && matchesTag;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-content-dark tracking-tight">
            Personal Journal
          </h1>
          <p className="text-xs text-content-muted mt-1 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-olive" />
            Your private sanctuary for thoughts, gratitude, and daily clarity
          </p>
        </div>
        <Button onClick={openCreateModal} className="gap-2 shadow-sm">
          <Plus className="w-4 h-4" /> New Journal Entry
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <Card variant="glass" className="p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-8">
            <Input
              placeholder="Search journals by title or words..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon={<Search className="w-4 h-4" />}
            />
          </div>

          <div className="sm:col-span-4">
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="w-full text-xs font-medium rounded-xl bg-white/70 border border-cream-warm px-3 py-2.5 text-content-dark focus:outline-none focus:ring-2 focus:ring-olive-sage/60"
            >
              <option value="all">All Tags</option>
              {allTags.map((tag) => (
                <option key={tag} value={tag}>
                  #{tag}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Journal Entries Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {loading ? (
          <div className="col-span-full text-center py-16 text-content-muted text-sm">
            Loading your entries...
          </div>
        ) : filteredEntries.length > 0 ? (
          filteredEntries.map((e) => (
            <Card
              key={e._id}
              variant="glass"
              className="p-6 flex flex-col justify-between bg-white/80"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-xs text-content-muted">
                    <Calendar className="w-3.5 h-3.5 text-olive-sage" />
                    <span>{new Date(e.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(e)}
                      className="p-1.5 rounded-lg text-content-muted hover:text-content-dark hover:bg-cream-warm"
                      aria-label="Edit entry"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteEntry(e._id)}
                      className="p-1.5 rounded-lg text-content-muted hover:text-red-600 hover:bg-red-50"
                      aria-label="Delete entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-bold text-content-dark mt-1">
                  {e.title}
                </h3>

                <p className="text-xs text-content-dark/80 mt-2.5 leading-relaxed whitespace-pre-line line-clamp-4 font-serif">
                  {e.content}
                </p>

                {/* Attached Images */}
                {e.images && e.images.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mt-4">
                    {e.images.map((img) => (
                      <img
                        key={img.publicId}
                        src={img.url}
                        alt="Journal photo"
                        className="w-full h-20 object-cover rounded-xl border border-cream-warm shadow-subtle"
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Tags */}
              {e.tags && e.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-cream-warm">
                  {e.tags.map((tag) => (
                    <Badge key={tag} variant="cream" size="sm">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              )}
            </Card>
          ))
        ) : (
          <div className="col-span-full">
            <Card variant="glass" className="text-center py-16">
              <BookOpen className="w-10 h-10 text-olive-sage mx-auto mb-2 opacity-60" />
              <h3 className="text-sm font-bold text-content-dark">No journal entries found</h3>
              <p className="text-xs text-content-muted mt-1">
                Reflect on your day, write your thoughts, and celebrate your moments.
              </p>
              <Button onClick={openCreateModal} size="sm" variant="outline" className="mt-4">
                <Plus className="w-3.5 h-3.5" /> Write First Entry
              </Button>
            </Card>
          </div>
        )}
      </div>

      {/* Entry Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingEntry ? "Edit Journal Entry" : "New Journal Entry"}
        description="Preserve your reflections, gratitude, and milestones."
        maxWidth="lg"
      >
        <form onSubmit={handleSaveEntry} className="space-y-4">
          <Input
            label="Title"
            placeholder="e.g., Morning Thoughts, A peaceful walk, Weekly review"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <Textarea
            label="Your Reflection"
            placeholder="Write freely and honestly..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={6}
            required
          />

          <Input
            label="Tags (Comma separated)"
            placeholder="Gratitude, Nature, Clarity, Fitness"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            icon={<Tag className="w-4 h-4" />}
          />

          {/* Cloudinary Image Attachment */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-content-dark block">
              Photo Attachments (Optional, via Cloudinary)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              {images.map((img) => (
                <div key={img.publicId} className="relative group">
                  <img
                    src={img.url}
                    alt="Uploaded thumbnail"
                    className="w-16 h-16 object-cover rounded-xl border border-cream-warm shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(img.publicId)}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center text-[10px] shadow"
                  >
                    ✕
                  </button>
                </div>
              ))}

              <label className="cursor-pointer border-2 border-dashed border-olive-sage/50 rounded-xl px-4 py-3 flex items-center gap-2 hover:bg-olive-sage/10 text-xs text-olive-deep font-semibold transition-colors">
                <Upload className="w-4 h-4" />
                <span>{uploadingImage ? "Uploading..." : "Attach Image"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-cream-warm">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting}>
              {editingEntry ? "Update Entry" : "Save Journal"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
