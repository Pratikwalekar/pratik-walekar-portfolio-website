"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { SectionHeader } from "@/components/portfolio/section-header";
import { ProjectCard, PublicProject } from "@/components/portfolio/project-card";
import { EmptyState, ErrorState, LoadingState } from "@/components/portfolio/state-views";
import { SmoothLoad } from "@/components/ui/smooth-load";
import { useSiteConfig } from "@/components/providers/site-config-provider";

export default function ProjectsPage() {
  const { config, portfolioIdentifier, portfolioData, basePath, loading: contextLoading } = useSiteConfig();
  const pageCfg = config.pages.projects;

  const [projects, setProjects] = useState<PublicProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedTech, setSelectedTech] = useState<string>("ALL");
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const fetchProjects = useCallback(async () => {
    if (portfolioIdentifier) {
      if (portfolioData) {
        setProjects(portfolioData.projects || []);
        setLoading(false);
        setError(null);
      } else if (!contextLoading) {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get("/projects");
      setProjects(res.data?.data || []);
    } catch {
      setError("Could not fetch projects from the backend API.");
    } finally {
      setLoading(false);
    }
  }, [portfolioIdentifier, portfolioData, contextLoading]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const allTechs = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      if (Array.isArray(p.techStack)) {
        p.techStack.forEach((t) => set.add(t));
      }
    });
    return Array.from(set).slice(0, 10);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (featuredOnly && !p.featured) return false;
      if (selectedTech !== "ALL") {
        const stack = Array.isArray(p.techStack) ? p.techStack : [];
        if (!stack.includes(selectedTech)) return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesTitle = p.title.toLowerCase().includes(q);
        const matchesTagline = p.tagline.toLowerCase().includes(q);
        const matchesTech = (Array.isArray(p.techStack) ? p.techStack : []).some((t) =>
          t.toLowerCase().includes(q)
        );
        return matchesTitle || matchesTagline || matchesTech;
      }
      return true;
    });
  }, [projects, featuredOnly, selectedTech, search]);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-20">
      <SectionHeader badge={pageCfg.badge} title={pageCfg.title} description={pageCfg.description} />

      {projects.length > 0 && (
        <div className="theme-surface mt-10 border p-4 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1">
              <Search className="theme-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={pageCfg.searchPlaceholder || "Search by project name, summary, or tech stack..."}
                className="theme-input w-full rounded-xl border pl-10 pr-4 py-2.5 text-sm"
              />
            </div>

            <label className="theme-muted inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={featuredOnly}
                onChange={(e) => setFeaturedOnly(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              <span className="theme-text-main">Featured only</span>
            </label>
          </div>

          {allTechs.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedTech("ALL")}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  selectedTech === "ALL" ? "theme-accent-bg" : "theme-muted border hover:opacity-80"
                }`}
              >
                All
              </button>
              {allTechs.map((tech) => (
                <button
                  key={tech}
                  type="button"
                  onClick={() => setSelectedTech(tech)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                    selectedTech === tech ? "theme-accent-bg" : "theme-muted border hover:opacity-80"
                  }`}
                >
                  {tech}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="mt-10 sm:mt-12">
        <SmoothLoad loading={loading} fallback={<LoadingState message="Loading projects from backend API..." />}>
          {() =>
            error ? (
              <ErrorState message={error} onRetry={fetchProjects} />
            ) : projects.length === 0 ? (
              <EmptyState
                title="No projects added yet"
                description="Projects published through the CMS Admin will appear here in real-time."
                ctaLabel="Login to CMS to Add Projects"
                ctaHref="/login"
              />
            ) : filteredProjects.length === 0 ? (
              <div className="theme-surface border p-10 text-center">
                <h3 className="theme-text-main text-base font-bold">No matching projects</h3>
                <p className="theme-text-muted mt-1 text-sm">Try clearing your search or tech filter.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setSelectedTech("ALL");
                    setFeaturedOnly(false);
                  }}
                  className="theme-accent-text mt-4 text-xs font-semibold hover:underline"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {filteredProjects.map((project, idx) => (
                  <div
                    key={project.id}
                    style={{ animationDelay: `${Math.min(idx * 55, 320)}ms` }}
                    className="animate-fade-up"
                  >
                    <ProjectCard project={project} showExternalLinks basePath={basePath} />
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
