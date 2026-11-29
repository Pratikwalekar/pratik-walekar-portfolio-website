"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteConfig } from "@/components/providers/site-config-provider";
import { resolveMediaUrl } from "@/lib/site-config";

export function PublicNavbar() {
  const pathname = usePathname();
  const { config, basePath } = useSiteConfig();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = useMemo(() => {
    const n = config.navigation;
    const links = [{ label: n.labels.home || "Home", href: basePath || "/", isHome: true }];
    if (n.showAbout) links.push({ label: n.labels.about || "About", href: `${basePath}/about`, isHome: false });
    if (n.showProjects)
      links.push({ label: n.labels.projects || "Projects", href: `${basePath}/projects`, isHome: false });
    if (n.showExperience)
      links.push({ label: n.labels.experience || "Experience", href: `${basePath}/experience`, isHome: false });
    if (n.showEducation)
      links.push({ label: n.labels.education || "Education", href: `${basePath}/education`, isHome: false });
    if (n.showCertifications)
      links.push({
        label: n.labels.certifications || "Certifications",
        href: `${basePath}/certifications`,
        isHome: false
      });
    if (n.showResume) links.push({ label: n.labels.resume || "Resume", href: `${basePath}/resume`, isHome: false });
    if (n.showContact)
      links.push({ label: n.labels.contact || "Contact", href: `${basePath}/contact`, isHome: false });
    return links;
  }, [config.navigation, basePath]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const isActive = (href: string, isHome: boolean) => {
    if (isHome) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="theme-header sticky top-0 z-50 border-b backdrop-blur-md shadow-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href={basePath || "/"} className="flex items-center gap-2.5 group shrink-0">
          {config.brand.brandLogoUrl ? (
            <img
              src={resolveMediaUrl(config.brand.brandLogoUrl)}
              alt={config.brand.brandName}
              className="h-8 w-8 rounded-lg object-cover border theme-border"
            />
          ) : (
            <span className="theme-accent-bg flex h-8 w-8 items-center justify-center rounded-lg font-extrabold text-sm shadow-sm group-hover:scale-105 transition-transform">
              {(config.brand.brandLogoLetter || config.brand.brandName || "P").charAt(0).toUpperCase()}
            </span>
          )}
          <span className="theme-text-main text-lg font-bold tracking-tight">
            {config.brand.brandName}
            <span className="theme-accent-text">.</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1 text-sm font-medium">
          {navLinks.map((link) => {
            const active = isActive(link.href, link.isHome);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-1.5 transition-all duration-200 whitespace-nowrap ${
                  active
                    ? "theme-accent-soft border font-semibold shadow-xs"
                    : "theme-text-muted hover:bg-[var(--accent-soft)]/50 hover:text-[var(--text-main)]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {!basePath && config.brand.showCmsPortalButton && (
            <Link href="/register" className="hidden md:inline-flex">
              <Button variant="primary" size="sm" className="whitespace-nowrap">
                Create Portfolio
              </Button>
            </Link>
          )}
          {config.brand.showCmsPortalButton && (
            <Link href="/login" className="hidden sm:inline-flex">
              <Button variant="secondary" size="sm" className="gap-1.5 whitespace-nowrap">
                <span>{config.brand.cmsButtonLabel || "CMS Portal"}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="theme-surface inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-xl border transition-colors"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="theme-surface animate-slide-down lg:hidden border-t rounded-none">
          <nav className="mx-auto max-w-6xl px-4 py-4 flex flex-col gap-1">
            {navLinks.map((link) => {
              const active = isActive(link.href, link.isHome);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                    active ? "theme-accent-soft border font-semibold" : "theme-text-main hover:opacity-80"
                  }`}
                >
                  <span>{link.label}</span>
                  {active && <span className="theme-accent-bg h-2 w-2 rounded-full" />}
                </Link>
              );
            })}

            {config.brand.showCmsPortalButton && (
              <div className="theme-border mt-3 pt-3 border-t">
                <Link href="/login" className="block">
                  <Button variant="primary" size="md" className="w-full gap-1.5">
                    <span>{config.brand.cmsButtonLabel || "CMS Portal"}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
