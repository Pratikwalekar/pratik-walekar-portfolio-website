import React from "react";
import Link from "next/link";
import { ArrowUpRight, Code2, Sparkles } from "lucide-react";
import { resolveMediaUrl } from "@/lib/site-config";

export interface PublicProject {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  description?: string;
  thumbnailUrl: string;
  liveUrl?: string;
  githubUrl?: string;
  techStack: string[];
  featured: boolean;
}

export const PROJECT_FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop";

export function ProjectCard({
  project,
  index,
  showExternalLinks = true,
  showTechTags = true,
  basePath = "",
  tallCover = false
}: {
  project: PublicProject;
  index?: number;
  showExternalLinks?: boolean;
  showTechTags?: boolean;
  basePath?: string;
  tallCover?: boolean;
}) {
  const stack = Array.isArray(project.techStack) ? project.techStack : [];
  const detailHref = `${basePath}/projects/${project.slug}`;
  const indexLabel = typeof index === "number" ? String(index + 1).padStart(2, "0") : null;

  return (
    <div className="theme-surface theme-card-interactive group flex h-full flex-col border overflow-hidden shadow-sm">
      <Link
        href={detailHref}
        className={`theme-muted relative ${tallCover ? "h-56 sm:h-64" : "h-52"} w-full overflow-hidden block`}
      >
        <img
          src={resolveMediaUrl(project.thumbnailUrl) || PROJECT_FALLBACK_IMAGE}
          alt={project.title}
          className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
          onError={(e) => {
            (e.target as HTMLImageElement).src = PROJECT_FALLBACK_IMAGE;
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/15 to-transparent opacity-85 transition-opacity duration-300 group-hover:opacity-95"
        />

        {indexLabel && (
          <span className="absolute top-3 left-3 rounded-full bg-slate-950/70 px-2.5 py-0.5 text-[11px] font-mono font-bold text-white backdrop-blur-md border border-white/15">
            {indexLabel}
          </span>
        )}

        {project.featured && (
          <span className="theme-accent-soft absolute top-3 right-3 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md shadow-sm">
            <Sparkles className="h-3 w-3" />
            <span>Featured</span>
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <Link href={detailHref}>
            <h3 className="theme-text-main text-lg sm:text-xl font-bold tracking-tight transition-colors group-hover:text-[var(--accent-text)]">
              {project.title}
            </h3>
          </Link>
          <p className="theme-text-muted mt-2 text-xs sm:text-sm line-clamp-2 leading-relaxed">
            {project.tagline}
          </p>

          {showTechTags && stack.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {stack.slice(0, 4).map((t, idx) => (
                <span
                  key={idx}
                  className="theme-muted rounded-md border px-2 py-0.5 text-[11px] font-mono font-medium"
                >
                  {t}
                </span>
              ))}
              {stack.length > 4 && (
                <span className="theme-muted rounded-md px-2 py-0.5 text-[11px]">
                  +{stack.length - 4}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="theme-border mt-6 pt-4 border-t flex flex-wrap items-center justify-between gap-2">
          <Link
            href={detailHref}
            className="theme-accent-soft theme-btn-radius inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-all hover:opacity-90"
          >
            <span>Case Study</span>
            <span className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5">
              →
            </span>
          </Link>

          {showExternalLinks && (project.githubUrl || project.liveUrl) && (
            <div className="flex items-center gap-2.5">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="theme-text-muted inline-flex items-center gap-1 text-xs font-medium hover:underline"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>Code</span>
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="theme-accent-text inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                >
                  <span>Live</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
