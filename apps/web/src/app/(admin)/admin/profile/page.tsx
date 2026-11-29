"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { ListSkeleton } from "@/components/ui/skeleton";
import { SmoothLoad, ensureMinDuration } from "@/components/ui/smooth-load";
import { MediaPickerField } from "@/components/admin/media-picker-field";

interface SocialLink {
  id: string;
  platform: string;
  url: string;
}

export default function AdminProfilePage() {
  const [name, setName] = useState("");
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);

  const [newPlatform, setNewPlatform] = useState("");
  const [newUrl, setNewUrl] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [addingSocial, setAddingSocial] = useState(false);
  const [deletingSocialId, setDeletingSocialId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/profile?scope=mine");
      const p = res.data?.data;
      if (p) {
        setName(p.user?.name || "");
        setHeadline(p.headline || "");
        setBio(p.bio || "");
        setLocation(p.location || "");
        setPhone(p.phone || "");
        setAvatarUrl(p.avatarUrl || "");
        setResumeUrl(p.resumeUrl || "");
        setSocialLinks(p.socialLinks || []);
      }
    } catch {
      setError("Failed to load profile.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    const startedAt = Date.now();
    try {
      await apiClient.put("/profile", { name, headline, bio, location, phone, avatarUrl, resumeUrl });
      await ensureMinDuration(startedAt);
      setMessage("Profile saved successfully.");
    } catch (err: any) {
      await ensureMinDuration(startedAt);
      setError(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddSocial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlatform.trim() || !newUrl.trim()) return;
    setAddingSocial(true);
    setError(null);
    try {
      const res = await apiClient.post("/social-links", {
        platform: newPlatform.trim(),
        url: newUrl.trim(),
        order: socialLinks.length
      });
      if (res.data?.data) {
        setSocialLinks((prev) => [...prev, res.data.data]);
      }
      setNewPlatform("");
      setNewUrl("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to add social link.");
    } finally {
      setAddingSocial(false);
    }
  };

  const handleDeleteSocial = async (id: string) => {
    setDeletingSocialId(id);
    setError(null);
    try {
      await apiClient.delete(`/social-links/${id}`);
      setSocialLinks((prev) => prev.filter((s) => s.id !== id));
    } catch {
      setError("Failed to delete social link.");
    } finally {
      setDeletingSocialId(null);
    }
  };

  return (
    <SmoothLoad
      loading={loading}
      fallback={
        <div className="max-w-4xl">
          <ListSkeleton count={3} />
        </div>
      }
    >
      <div className="max-w-4xl space-y-8">
      <div className="pb-6 border-b border-slate-200">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Profile & Social Links
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Update your personal details displayed across the Home, About, Contact, and Resume pages.
        </p>
      </div>

      {error && (
        <div className="animate-fade-up rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}
      {message && (
        <div className="animate-fade-up rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 font-medium">
          {message}
        </div>
      )}

      <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700">Display Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Morgan"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700">Headline *</label>
            <input
              type="text"
              required
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="Senior Full-Stack Software Architect"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-slate-700">Bio / Summary *</label>
          <textarea
            required
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Write a concise summary of your experience and specialties..."
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="San Francisco, CA / Remote"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700">Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 123-4567"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <MediaPickerField
            label="Avatar Picture"
            acceptType="image"
            value={avatarUrl}
            onChange={setAvatarUrl}
          />
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700">External Resume PDF URL</label>
            <input
              type="url"
              value={resumeUrl}
              onChange={(e) => setResumeUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
            />
          </div>
        </div>

        <Button type="submit" size="md" loading={saving} loadingText="Saving...">
          Save Profile
        </Button>
      </form>

      {/* Social Links */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm space-y-5">
        <h2 className="text-lg font-bold text-slate-900">Social Links</h2>

        <form onSubmit={handleAddSocial} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={newPlatform}
            onChange={(e) => setNewPlatform(e.target.value)}
            placeholder="Platform (e.g. GitHub)"
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
          />
          <input
            type="url"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            placeholder="https://github.com/username"
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
          />
          <Button type="submit" size="md" loading={addingSocial} loadingText="Adding..." className="gap-1.5">
            <Plus className="h-4 w-4" />
            <span>Add Link</span>
          </Button>
        </form>

        {socialLinks.length > 0 && (
          <div className="space-y-2">
            {socialLinks.map((link) => (
              <div
                key={link.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm"
              >
                <div className="min-w-0">
                  <span className="font-bold text-slate-900">{link.platform}: </span>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-600 hover:underline break-all"
                  >
                    {link.url}
                  </a>
                </div>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  loading={deletingSocialId === link.id}
                  onClick={() => handleDeleteSocial(link.id)}
                  className="self-end sm:self-auto"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    </SmoothLoad>
  );
}
