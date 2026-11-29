"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { ListSkeleton } from "@/components/ui/skeleton";
import { SmoothLoad } from "@/components/ui/smooth-load";
import { resolveMediaUrl } from "@/lib/site-config";

interface Project {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  description: string;
  thumbnailUrl: string;
  liveUrl?: string;
  githubUrl?: string;
  techStack: string[];
  featured: boolean;
  order: number;
  createdAt: string;
}

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchProjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get("/projects?scope=mine");
      setProjects(res.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load projects from API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;

    setDeletingId(id);
    try {
      await apiClient.delete(`/projects/${id}`);
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete project.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-6xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Projects CMS</h1>
          <p className="mt-1 text-sm text-slate-500">
            Add, update, or remove portfolio showcase projects. Changes reflect instantly on the public site.
          </p>
        </div>
        <Link href="/admin/projects/new" className="self-start sm:self-auto">
          <Button size="md" className="gap-2">
            <span>+</span> Add New Project
          </Button>
        </Link>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 font-medium">
          {error}
        </div>
      )}

      {/* Projects List */}
      <div className="mt-8">
        <SmoothLoad loading={loading} fallback={<ListSkeleton count={3} />}>
          {() =>
            projects.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-14 text-center">
                <h3 className="text-lg font-bold text-slate-800">No projects found in database</h3>
                <p className="mt-2 text-sm text-slate-500 max-w-sm mx-auto">
                  Your portfolio has no projects yet. Click below to publish your first project.
                </p>
                <Link href="/admin/projects/new" className="mt-6 inline-block">
                  <Button>Create First Project</Button>
                </Link>
              </div>
            ) : (
              <div className="grid gap-4">
            {projects.map((project) => (
              <div
                key={project.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm transition-all hover:border-slate-300 hover:shadow-md"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
                  <img
                    src={resolveMediaUrl(project.thumbnailUrl)}
                    alt={project.title}
                    className="h-36 sm:h-16 w-full sm:w-24 rounded-xl object-cover bg-slate-100 border border-slate-200 shrink-0"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop";
                    }}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-base">{project.title}</h3>
                      {project.featured && (
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 border border-amber-200">
                          Featured ⭐
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{project.tagline}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {(Array.isArray(project.techStack) ? project.techStack : []).map((t, idx) => (
                        <span
                          key={idx}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700 font-mono font-medium"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Live Demo ↗
                    </a>
                  )}
                  <Link href={`/admin/projects/${project.id}/edit`}>
                    <Button variant="secondary" size="sm">
                      Edit
                    </Button>
                  </Link>
                  <Button
                    variant="danger"
                    size="sm"
                    loading={deletingId === project.id}
                    loadingText="Deleting..."
                    onClick={() => handleDelete(project.id, project.title)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
              </div>
            )
          }
        </SmoothLoad>
      </div>
    </div>
  );
}
