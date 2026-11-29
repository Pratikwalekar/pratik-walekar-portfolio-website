import React from "react";

interface SectionHeaderProps {
  badge: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}

export function SectionHeader({ badge, title, description, align = "center" }: SectionHeaderProps) {
  const isCenter = align === "center";
  return (
    <div className={`${isCenter ? "mx-auto max-w-2xl text-center" : "max-w-2xl"} animate-fade-up`}>
      <span className="theme-accent-soft inline-block rounded-full border px-3.5 py-1 text-xs font-semibold">
        {badge}
      </span>
      <h1 className="theme-text-main mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
        {title}
      </h1>
      {description && (
        <p className="theme-text-muted mt-4 text-sm sm:text-base leading-relaxed">{description}</p>
      )}
    </div>
  );
}
