"use client";

import Link from "next/link";
import { useSiteConfig } from "@/components/providers/site-config-provider";

export function PublicFooter() {
  const { config, basePath } = useSiteConfig();
  const nav = config.navigation;

  return (
    <footer className="theme-surface theme-border border-t rounded-none py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-6 text-xs theme-text-muted">
        <div className="flex flex-wrap items-center justify-center gap-2 font-medium theme-text-main text-center">
          <span>
            © {new Date().getFullYear()} {config.brand.footerCopyright || config.brand.brandName}.
          </span>
          {config.brand.footerTagline && (
            <>
              <span className="hidden sm:inline">•</span>
              <span className="theme-accent-text">{config.brand.footerTagline}</span>
            </>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          {nav.showAbout && (
            <Link href={`${basePath}/about`} className="hover:underline">
              {nav.labels.about}
            </Link>
          )}
          {nav.showProjects && (
            <Link href={`${basePath}/projects`} className="hover:underline">
              {nav.labels.projects}
            </Link>
          )}
          {nav.showExperience && (
            <Link href={`${basePath}/experience`} className="hover:underline">
              {nav.labels.experience}
            </Link>
          )}
          {nav.showResume && (
            <Link href={`${basePath}/resume`} className="hover:underline">
              {nav.labels.resume}
            </Link>
          )}
          {nav.showContact && (
            <Link href={`${basePath}/contact`} className="hover:underline">
              {nav.labels.contact}
            </Link>
          )}
          {config.brand.showCmsPortalButton && (
            <Link href="/login" className="theme-accent-text font-semibold hover:underline">
              CMS Admin
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}
