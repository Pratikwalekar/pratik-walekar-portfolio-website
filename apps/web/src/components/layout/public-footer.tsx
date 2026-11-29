"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useSiteConfig } from "@/components/providers/site-config-provider";
import { resolveMediaUrl, scopePortfolioHref } from "@/lib/site-config";

export function PublicFooter() {
  const { config, basePath } = useSiteConfig();
  const nav = config.navigation;
  const footerLayout = config.brand.footerLayout || "classic-bar";

  const footerLinks = [
    nav.showAbout && { label: nav.labels.about, href: `${basePath}/about` },
    nav.showProjects && { label: nav.labels.projects, href: `${basePath}/projects` },
    nav.showExperience && { label: nav.labels.experience, href: `${basePath}/experience` },
    nav.showEducation && { label: nav.labels.education, href: `${basePath}/education` },
    nav.showCertifications && { label: nav.labels.certifications, href: `${basePath}/certifications` },
    nav.showResume && { label: nav.labels.resume, href: `${basePath}/resume` },
    nav.showContact && { label: nav.labels.contact, href: `${basePath}/contact` }
  ].filter(Boolean) as { label: string; href: string }[];

  const brandMark = (
    <div className="flex items-center gap-2.5">
      {config.brand.brandLogoUrl ? (
        <img
          src={resolveMediaUrl(config.brand.brandLogoUrl)}
          alt={config.brand.brandName}
          className="h-8 w-8 rounded-lg object-cover border theme-border"
        />
      ) : (
        <span className="theme-accent-bg flex h-8 w-8 items-center justify-center rounded-lg font-extrabold text-sm shadow-sm">
          {(config.brand.brandLogoLetter || config.brand.brandName || "P").charAt(0).toUpperCase()}
        </span>
      )}
      <span className="theme-text-main text-base font-bold tracking-tight">
        {config.brand.brandName}
        <span className="theme-accent-text">.</span>
      </span>
    </div>
  );

  const copyrightLine = (
    <div className="flex flex-wrap items-center gap-2 text-xs font-medium theme-text-main">
      <span>
        © {new Date().getFullYear()} {config.brand.footerCopyright || config.brand.brandName}.
      </span>
      {config.brand.footerTagline && (
        <>
          <span className="hidden sm:inline opacity-50">•</span>
          <span className="theme-accent-text">{config.brand.footerTagline}</span>
        </>
      )}
    </div>
  );

  if (footerLayout === "multi-column") {
    return (
      <footer className="theme-surface theme-border border-t rounded-none py-12 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5 space-y-3">
              {brandMark}
              <p className="theme-text-muted text-xs sm:text-sm leading-relaxed max-w-sm">
                {config.brand.seoDescription || config.brand.footerTagline}
              </p>
            </div>

            <div className="md:col-span-4 space-y-3">
              <div className="theme-text-main text-xs font-bold uppercase tracking-wider">Explore</div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs theme-text-muted">
                <Link href={basePath || "/"} className="hover:underline">
                  {nav.labels.home || "Home"}
                </Link>
                {footerLinks.map((link) => (
                  <Link key={link.href} href={link.href} className="hover:underline">
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="md:col-span-3 space-y-3">
              <div className="theme-text-main text-xs font-bold uppercase tracking-wider">Workspace</div>
              <div className="flex flex-col items-start gap-2 text-xs">
                {nav.showContact && (
                  <Link
                    href={scopePortfolioHref(basePath, "/contact")}
                    className="theme-accent-text font-semibold inline-flex items-center gap-1 hover:underline"
                  >
                    <span>Get in Touch</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}
                {!basePath && config.brand.showCmsPortalButton && (
                  <Link href="/register" className="theme-text-muted hover:underline">
                    Create Your Portfolio
                  </Link>
                )}
                {config.brand.showCmsPortalButton && (
                  <Link href="/login" className="theme-text-muted hover:underline">
                    {config.brand.cmsButtonLabel || "CMS Admin"}
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div className="theme-border border-t pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            {copyrightLine}
            <span className="theme-text-muted text-[11px]">Built with Headless Portfolio Studio</span>
          </div>
        </div>
      </footer>
    );
  }

  if (footerLayout === "centered-minimal") {
    return (
      <footer className="theme-surface theme-border border-t rounded-none py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 flex flex-col items-center text-center gap-5">
          {brandMark}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs theme-text-muted">
            <Link href={basePath || "/"} className="hover:underline">
              {nav.labels.home || "Home"}
            </Link>
            {footerLinks.map((link) => (
              <Link key={link.href} href={link.href} className="hover:underline">
                {link.label}
              </Link>
            ))}
            {config.brand.showCmsPortalButton && (
              <Link href="/login" className="theme-accent-text font-semibold hover:underline">
                {config.brand.cmsButtonLabel || "CMS Admin"}
              </Link>
            )}
          </div>
          <div className="theme-border w-full border-t pt-5 flex justify-center">{copyrightLine}</div>
        </div>
      </footer>
    );
  }

  if (footerLayout === "cta-card") {
    return (
      <footer className="py-10 sm:py-14 px-4 sm:px-6">
        <div className="theme-surface theme-border mx-auto max-w-6xl rounded-[var(--radius-card)] border p-6 sm:p-8 shadow-md space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              {brandMark}
              <p className="theme-text-muted text-xs sm:text-sm max-w-lg">
                {config.homeSections.ctaDescription || config.brand.seoDescription}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {nav.showContact && (
                <Link
                  href={scopePortfolioHref(basePath, "/contact")}
                  className="theme-accent-bg theme-btn-radius inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold shadow-sm"
                >
                  <span>{config.homeSections.ctaPrimaryLabel || "Contact Me"}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              )}
              {config.brand.showCmsPortalButton && (
                <Link
                  href="/login"
                  className="theme-muted theme-btn-radius border px-3.5 py-2 text-xs font-semibold hover:opacity-85"
                >
                  {config.brand.cmsButtonLabel || "CMS Portal"}
                </Link>
              )}
            </div>
          </div>

          <div className="theme-border border-t pt-5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs theme-text-muted">
            {copyrightLine}
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              {footerLinks.map((link) => (
                <Link key={link.href} href={link.href} className="hover:underline">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </footer>
    );
  }

  // Default: "classic-bar"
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
