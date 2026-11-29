"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Code2, Sparkles } from "lucide-react";
import { ProjectLayoutStyle, resolveMediaUrl } from "@/lib/site-config";
import { PROJECT_FALLBACK_IMAGE, ProjectCard, PublicProject } from "@/components/portfolio/project-card";

interface ProjectShowcaseProps {
  projects: PublicProject[];
  layout?: ProjectLayoutStyle;
  gridColumns?: 2 | 3;
  showTechTags?: boolean;
  showExternalLinks?: boolean;
  basePath?: string;
}

function HorizontalSplitCard({
  project,
  index,
  reversed = false,
  badgeText,
  showTechTags,
  showExternalLinks,
  basePath,
  prominent = false
}: {
  project: PublicProject;
  index: number;
  reversed?: boolean;
  badgeText?: string;
  showTechTags: boolean;
  showExternalLinks: boolean;
  basePath: string;
  prominent?: boolean;
}) {
  const stack = Array.isArray(project.techStack) ? project.techStack : [];
  const detailHref = `${basePath}/projects/${project.slug}`;
  const indexStr = String(index + 1).padStart(2, "0");

  return (
    <div className="theme-surface theme-card-interactive animate-fade-up group grid grid-cols-1 lg:grid-cols-12 overflow-hidden border shadow-md">
      <Link
        href={detailHref}
        className={`theme-muted relative ${
          prominent ? "lg:col-span-7 min-h-[240px] sm:min-h-[300px] lg:min-h-[340px]" : "lg:col-span-6 min-h-[220px] sm:min-h-[270px]"
        } overflow-hidden block ${reversed ? "lg:order-2" : ""}`}
      >
        <img
          src={resolveMediaUrl(project.thumbnailUrl) || PROJECT_FALLBACK_IMAGE}
          alt={project.title}
          className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          onError={(e) => {
            (e.target as HTMLImageElement).src = PROJECT_FALLBACK_IMAGE;
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/15 to-transparent"
        />
        <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-slate-950/70 px-3 py-1 text-[11px] font-mono font-bold text-white backdrop-blur-md border border-white/15">
            {badgeText ? `${indexStr} • ${badgeText}` : indexStr}
          </span>
          {project.featured && (
            <span className="theme-accent-soft inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold backdrop-blur-md">
              <Sparkles className="h-3 w-3" />
              <span>Featured</span>
            </span>
          )}
        </div>
      </Link>

      <div
        className={`${
          prominent ? "lg:col-span-5" : "lg:col-span-6"
        } flex flex-col justify-between p-6 sm:p-8 lg:p-9 ${reversed ? "lg:order-1" : ""}`}
      >
        <div>
          <Link href={detailHref}>
            <h3
              className={`theme-text-main ${
                prominent ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
              } font-extrabold tracking-tight leading-snug transition-colors group-hover:text-[var(--accent-text)]`}
            >
              {project.title}
            </h3>
          </Link>
          <p className="theme-text-muted mt-3 text-sm sm:text-base leading-relaxed">
            {project.tagline}
          </p>
          {project.description && (
            <p className="theme-text-muted mt-3 text-xs sm:text-sm opacity-85 line-clamp-3 leading-relaxed">
              {project.description}
            </p>
          )}

          {showTechTags && stack.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-1.5">
              {stack.slice(0, 6).map((t, idx) => (
                <span
                  key={idx}
                  className="theme-muted rounded-md border px-2.5 py-1 text-[11px] font-mono font-medium"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="theme-border mt-6 pt-5 border-t flex flex-wrap items-center gap-3">
          <Link
            href={detailHref}
            className="theme-accent-bg theme-btn-radius inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold shadow-sm transition-transform active:scale-[0.98]"
          >
            <span>Explore Case Study</span>
            <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>

          {showExternalLinks && project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="theme-surface theme-btn-radius inline-flex items-center gap-1 border px-3.5 py-2 text-xs font-semibold hover:opacity-85"
            >
              <span>Live Demo</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}

          {showExternalLinks && project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="theme-text-muted inline-flex items-center gap-1 px-2 py-2 text-xs font-semibold hover:underline"
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>Source</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function BentoCinematicTile({
  project,
  index,
  showTechTags,
  showExternalLinks,
  basePath
}: {
  project: PublicProject;
  index: number;
  showTechTags: boolean;
  showExternalLinks: boolean;
  basePath: string;
}) {
  const stack = Array.isArray(project.techStack) ? project.techStack : [];
  const detailHref = `${basePath}/projects/${project.slug}`;

  return (
    <div className="theme-card-interactive theme-border group relative flex h-full min-h-[340px] sm:min-h-[390px] flex-col justify-between overflow-hidden rounded-[var(--radius-card)] border shadow-md">
      <img
        src={resolveMediaUrl(project.thumbnailUrl) || PROJECT_FALLBACK_IMAGE}
        alt={project.title}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
        onError={(e) => {
          (e.target as HTMLImageElement).src = PROJECT_FALLBACK_IMAGE;
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/65 to-slate-950/20"
      />

      <div className="relative z-10 flex items-center justify-between gap-2 p-5 sm:p-6">
        <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-mono font-bold text-white backdrop-blur-md border border-white/20">
          {String(index + 1).padStart(2, "0")}
        </span>
        {project.featured && (
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md border border-white/20">
            <Sparkles className="h-3 w-3" />
            <span>Featured Showcase</span>
          </span>
        )}
      </div>

      <div className="relative z-10 p-5 sm:p-7 space-y-4">
        <div>
          <Link href={detailHref}>
            <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight leading-snug hover:underline">
              {project.title}
            </h3>
          </Link>
          <p className="mt-2 text-xs sm:text-sm text-slate-200 line-clamp-2 leading-relaxed max-w-xl">
            {project.tagline}
          </p>
          {showTechTags && stack.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {stack.slice(0, 5).map((t, i) => (
                <span
                  key={i}
                  className="rounded-md bg-white/15 border border-white/20 px-2 py-0.5 text-[11px] font-mono text-white backdrop-blur-sm"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            href={detailHref}
            className="theme-accent-bg theme-btn-radius inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold shadow-sm"
          >
            <span>Explore Case Study</span>
            <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
          {showExternalLinks && project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="theme-btn-radius inline-flex items-center gap-1 border border-white/25 bg-white/15 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/25"
            >
              <span>Live</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
          {showExternalLinks && project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2 py-2 text-xs font-semibold text-slate-200 hover:text-white hover:underline"
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>Code</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function getBentoSpanClass(idx: number, total: number): string {
  if (total === 1) return "md:col-span-12";
  if (total === 2) return idx === 0 ? "md:col-span-7" : "md:col-span-5";
  if (total === 3) {
    if (idx === 0) return "md:col-span-7";
    if (idx === 1) return "md:col-span-5";
    return "md:col-span-12";
  }
  if (total === 5) {
    if (idx === 0) return "md:col-span-7";
    if (idx === 1) return "md:col-span-5";
    return "md:col-span-4";
  }
  const mod = idx % 4;
  if (mod === 0 || mod === 3) return "md:col-span-7";
  return "md:col-span-5";
}

function CarouselShowcase({
  projects,
  showTechTags,
  showExternalLinks,
  basePath
}: {
  projects: PublicProject[];
  showTechTags: boolean;
  showExternalLinks: boolean;
  basePath: string;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const scrollByCard = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.min(460, el.clientWidth * 0.85);
    el.scrollBy({ left: dir * (step + 24), behavior: "smooth" });
  };

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || projects.length === 0) return;
    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
    const ratio = el.scrollLeft / maxScroll;
    const idx = Math.min(projects.length - 1, Math.max(0, Math.round(ratio * (projects.length - 1))));
    setActiveIdx(idx);
  };

  const itemWidthClass =
    projects.length === 1
      ? "w-full"
      : projects.length === 2
        ? "w-[86vw] md:w-[calc(50%-12px)]"
        : "w-[86vw] sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="theme-text-muted text-xs font-mono font-semibold">
          {String(activeIdx + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")} Showcase
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Previous projects"
            className="theme-surface flex h-9 w-9 items-center justify-center rounded-full border shadow-sm transition-transform hover:scale-105 active:scale-95"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Next projects"
            className="theme-surface flex h-9 w-9 items-center justify-center rounded-full border shadow-sm transition-transform hover:scale-105 active:scale-95"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {projects.map((project, idx) => (
          <div
            key={project.id}
            style={{ animationDelay: `${Math.min(idx * 60, 280)}ms` }}
            className={`animate-fade-up shrink-0 snap-start ${itemWidthClass}`}
          >
            <ProjectCard
              project={project}
              index={idx}
              tallCover={projects.length <= 2}
              showTechTags={showTechTags}
              showExternalLinks={showExternalLinks}
              basePath={basePath}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProjectShowcase({
  projects,
  layout = "spotlight-grid",
  gridColumns = 3,
  showTechTags = true,
  showExternalLinks = true,
  basePath = ""
}: ProjectShowcaseProps) {
  if (projects.length === 0) return null;

  if (layout === "spotlight-grid") {
    const [lead, ...rest] = projects;
    // When there is only 1 remaining item (2 projects total), render it as a full-width
    // balanced horizontal strip so no 2/3 empty void sits beside a tiny narrow card.
    if (rest.length === 1) {
      return (
        <div className="space-y-7 sm:space-y-8">
          <HorizontalSplitCard
            project={lead}
            index={0}
            badgeText="Flagship"
            prominent
            showTechTags={showTechTags}
            showExternalLinks={showExternalLinks}
            basePath={basePath}
          />
          <HorizontalSplitCard
            project={rest[0]}
            index={1}
            reversed
            showTechTags={showTechTags}
            showExternalLinks={showExternalLinks}
            basePath={basePath}
          />
        </div>
      );
    }

    const subCols = rest.length === 2 || rest.length === 4 ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3";
    return (
      <div className="space-y-7 sm:space-y-8">
        <HorizontalSplitCard
          project={lead}
          index={0}
          badgeText="Flagship"
          prominent
          showTechTags={showTechTags}
          showExternalLinks={showExternalLinks}
          basePath={basePath}
        />
        {rest.length > 0 && (
          <div className={`grid grid-cols-1 ${subCols} gap-6 sm:gap-7`}>
            {rest.map((project, idx) => (
              <div
                key={project.id}
                style={{ animationDelay: `${Math.min((idx + 1) * 70, 350)}ms` }}
                className="animate-fade-up"
              >
                <ProjectCard
                  project={project}
                  index={idx + 1}
                  showTechTags={showTechTags}
                  showExternalLinks={showExternalLinks}
                  basePath={basePath}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (layout === "bento") {
    return (
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-7">
        {projects.map((project, idx) => {
          const spanClass = getBentoSpanClass(idx, projects.length);
          const isWide = spanClass.includes("col-span-7") || spanClass.includes("col-span-12");
          return (
            <div
              key={project.id}
              style={{ animationDelay: `${Math.min(idx * 65, 340)}ms` }}
              className={`animate-fade-up ${spanClass}`}
            >
              {isWide ? (
                <BentoCinematicTile
                  project={project}
                  index={idx}
                  showTechTags={showTechTags}
                  showExternalLinks={showExternalLinks}
                  basePath={basePath}
                />
              ) : (
                <ProjectCard
                  project={project}
                  index={idx}
                  showTechTags={showTechTags}
                  showExternalLinks={showExternalLinks}
                  basePath={basePath}
                />
              )}
            </div>
          );
        })}
      </div>
    );
  }

  if (layout === "editorial-rows") {
    return (
      <div className="space-y-6 sm:space-y-8">
        {projects.map((project, idx) => (
          <HorizontalSplitCard
            key={project.id}
            project={project}
            index={idx}
            reversed={idx % 2 === 1}
            showTechTags={showTechTags}
            showExternalLinks={showExternalLinks}
            basePath={basePath}
          />
        ))}
      </div>
    );
  }

  if (layout === "carousel") {
    return (
      <CarouselShowcase
        projects={projects}
        showTechTags={showTechTags}
        showExternalLinks={showExternalLinks}
        basePath={basePath}
      />
    );
  }

  // Default: "grid" — dynamically match column count when fewer projects exist so rows fill cleanly
  if (projects.length === 1) {
    return (
      <HorizontalSplitCard
        project={projects[0]}
        index={0}
        prominent
        showTechTags={showTechTags}
        showExternalLinks={showExternalLinks}
        basePath={basePath}
      />
    );
  }

  const effectiveCols = projects.length === 2 || projects.length === 4 ? 2 : gridColumns;
  const gridClass = effectiveCols === 2 ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3";

  return (
    <div className={`grid grid-cols-1 ${gridClass} gap-6 sm:gap-8`}>
      {projects.map((project, idx) => (
        <div
          key={project.id}
          style={{ animationDelay: `${Math.min(idx * 60, 320)}ms` }}
          className="animate-fade-up"
        >
          <ProjectCard
            project={project}
            index={idx}
            tallCover={effectiveCols === 2}
            showTechTags={showTechTags}
            showExternalLinks={showExternalLinks}
            basePath={basePath}
          />
        </div>
      ))}
    </div>
  );
}
