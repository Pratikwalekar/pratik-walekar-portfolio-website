import React from "react";
import Link from "next/link";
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

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop";

export function ProjectCard({
  project,
  showExternalLinks = false,
  basePath = ""
}: {
  project: PublicProject;
  showExternalLinks?: boolean;
  basePath?: string;
}) {
  const stack = Array.isArray(project.techStack) ? project.techStack : [];
  const detailHref = `${basePath}/projects/${project.slug}`;

  return (
    <div className="theme-surface theme-card-interactive group flex flex-col border overflow-hidden">
      <Link href={detailHref} className="theme-muted relative h-48 w-full overflow-hidden block">
        <img
          src={resolveMediaUrl(project.thumbnailUrl) || FALLBACK_IMAGE}
          alt={project.title}
          className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
          onError={(e) => {
            (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
          }}
        />
        {project.featured && (
          <span className="theme-accent-soft absolute top-3 right-3 rounded-full border px-2.5 py-0.5 text-xs font-semibold backdrop-blur-sm shadow-sm">
            Featured ⭐
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <Link href={detailHref}>
            <h3 className="theme-text-main text-lg sm:text-xl font-bold tracking-tight transition-colors">
              {project.title}
            </h3>
          </Link>
          <p className="theme-text-muted mt-2 text-xs sm:text-sm line-clamp-2 leading-relaxed">
            {project.tagline}
          </p>

          {stack.length > 0 && (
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
            className="theme-accent-text text-xs font-semibold inline-flex items-center gap-1 hover:underline"
          >
            <span>{showExternalLinks ? "Case Study" : "Read More"}</span>
            <span className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1">→</span>
          </Link>

          {showExternalLinks && (
            <div className="flex items-center gap-3">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="theme-text-muted text-xs font-medium hover:underline"
                >
                  Code
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-emerald-500 hover:underline"
                >
                  Live App ↗
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
