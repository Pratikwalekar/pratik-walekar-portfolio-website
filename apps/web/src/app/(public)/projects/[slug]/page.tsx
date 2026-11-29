"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/portfolio/state-views";
import { SmoothLoad } from "@/components/ui/smooth-load";
import { useSiteConfig } from "@/components/providers/site-config-provider";
import { resolveMediaUrl, scopePortfolioHref } from "@/lib/site-config";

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
  createdAt: string;
}

export default function ProjectDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const { portfolioIdentifier, basePath } = useSiteConfig();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;

    const fetchProject = async () => {
      try {
        const url = portfolioIdentifier
          ? `/portfolio/${portfolioIdentifier}/projects/${slug}`
          : `/projects/slug/${slug}`;
        const res = await apiClient.get(url);
        setProject(res.data.data);
      } catch (err: any) {
        setError(err.response?.data?.message || "Project not found.");
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [slug, portfolioIdentifier]);

  return (
    <SmoothLoad
      loading={loading}
      fallback={
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-24">
          <LoadingState message="Loading project details..." />
        </div>
      }
    >
      {() =>
        error || !project ? (
          <div className="mx-auto max-w-md px-4 sm:px-6 py-24 text-center">
            <h2 className="theme-text-main text-2xl font-bold">Project Not Found</h2>
            <p className="theme-text-muted mt-2 text-sm">
              The requested project might have been removed or unpublished.
            </p>
            <Link href={scopePortfolioHref(basePath, "/projects")} className="mt-6 inline-block">
              <Button variant="outline">← Back to All Projects</Button>
            </Link>
          </div>
        ) : (
          <article className="mx-auto max-w-4xl px-4 sm:px-6 py-10 sm:py-16">
      <Link href={scopePortfolioHref(basePath, "/projects")} className="theme-text-muted text-xs font-medium inline-block hover:underline">
        ← Back to Projects Showcase
      </Link>

      <header className="mt-5 sm:mt-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="theme-text-main text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            {project.title}
          </h1>
          {project.featured && (
            <span className="theme-accent-soft rounded-full border px-3 py-1 text-xs font-semibold">
              Featured ⭐
            </span>
          )}
        </div>
        <p className="theme-text-muted mt-3 text-base sm:text-lg font-medium">{project.tagline}</p>

        <div className="mt-5 flex flex-wrap gap-2">
          {(Array.isArray(project.techStack) ? project.techStack : []).map((t, idx) => (
            <span
              key={idx}
              className="theme-accent-soft rounded-lg border px-3 py-1 text-xs font-mono font-medium"
            >
              {t}
            </span>
          ))}
        </div>
      </header>

      <div className="theme-surface mt-8 overflow-hidden border shadow-md">
        <img
          src={resolveMediaUrl(project.thumbnailUrl)}
          alt={project.title}
          className="w-full max-h-[480px] object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&auto=format&fit=crop";
          }}
        />
      </div>

      {(project.liveUrl || project.githubUrl) && (
        <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noreferrer" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto gap-2">
                <span>View Live Application</span>
                <span>↗</span>
              </Button>
            </a>
          )}
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noreferrer" className="w-full sm:w-auto">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto gap-2">
                <span>Inspect Source Code</span>
                <span>↗</span>
              </Button>
            </a>
          )}
        </div>
      )}

      <section className="theme-surface mt-8 sm:mt-12 border p-6 sm:p-10 shadow-sm">
        <h2 className="theme-text-main text-lg sm:text-xl font-bold tracking-tight mb-4">
          Architecture & Implementation
        </h2>
        <div className="theme-text-muted text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
          {project.description}
        </div>
      </section>
    </article>
        )
      }
    </SmoothLoad>
  );
}
