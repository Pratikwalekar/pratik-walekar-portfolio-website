"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { ListSkeleton } from "@/components/ui/skeleton";
import { SmoothLoad } from "@/components/ui/smooth-load";
import { MediaPickerField } from "@/components/admin/media-picker-field";
import { triggerRouteLoader } from "@/components/ui/navigation-loader";

export default function EditProjectPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params?.id as string;

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [techStackInput, setTechStackInput] = useState("");
  const [featured, setFeatured] = useState(false);
  const [order, setOrder] = useState(0);

  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!projectId) return;

    const loadProject = async () => {
      try {
        const res = await apiClient.get(`/projects/${projectId}`);
        const p = res.data.data;
        setTitle(p.title || "");
        setSlug(p.slug || "");
        setTagline(p.tagline || "");
        setDescription(p.description || "");
        setThumbnailUrl(p.thumbnailUrl || "");
        setLiveUrl(p.liveUrl || "");
        setGithubUrl(p.githubUrl || "");
        setTechStackInput(Array.isArray(p.techStack) ? p.techStack.join(", ") : "");
        setFeatured(p.featured || false);
        setOrder(p.order || 0);
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load project details.");
      } finally {
        setFetching(false);
      }
    };

    loadProject();
  }, [projectId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const techStack = techStackInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      await apiClient.put(`/projects/${projectId}`, {
        title,
        slug,
        tagline,
        description,
        thumbnailUrl,
        liveUrl: liveUrl || undefined,
        githubUrl: githubUrl || undefined,
        techStack,
        featured,
        order: Number(order)
      });

      triggerRouteLoader();
      router.push("/admin/projects");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error?.details?.[0]?.message ||
          "Failed to update project."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <SmoothLoad
      loading={fetching}
      fallback={
        <div className="max-w-3xl">
          <ListSkeleton count={3} />
        </div>
      }
    >
      <div className="max-w-3xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Edit Project</h1>
          <p className="mt-1 text-sm text-slate-500">
            Updating project: <span className="text-indigo-600 font-semibold">{title}</span>
          </p>
        </div>
        <Link href="/admin/projects">
          <Button variant="outline" size="sm">
            ← Cancel
          </Button>
        </Link>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700">Project Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700">URL Slug *</label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-slate-700">Tagline *</label>
          <input
            type="text"
            required
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-slate-700">Full Description *</label>
          <textarea
            required
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600 font-sans"
          />
        </div>

        <MediaPickerField
          label="Thumbnail Image *"
          acceptType="image"
          value={thumbnailUrl}
          onChange={setThumbnailUrl}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700">Live Demo URL</label>
            <input
              type="url"
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700">GitHub Repository URL</label>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-slate-700">Tech Stack *</label>
          <input
            type="text"
            required
            value={techStackInput}
            onChange={(e) => setTechStackInput(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-sm font-semibold text-slate-800">Featured on Home Page</span>
          </label>

          <div className="flex items-center gap-2">
            <label className="text-xs uppercase font-medium text-slate-500">Order:</label>
            <input
              type="number"
              value={order}
              onChange={(e) => setOrder(Number(e.target.value))}
              className="w-16 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs text-slate-900"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-200">
          <Button type="submit" size="lg" loading={saving} loadingText="Updating...">
            Save Changes
          </Button>
          <Link href="/admin/projects">
            <Button variant="secondary" size="lg">
              Cancel
            </Button>
          </Link>
        </div>
      </form>
    </div>
    </SmoothLoad>
  );
}
