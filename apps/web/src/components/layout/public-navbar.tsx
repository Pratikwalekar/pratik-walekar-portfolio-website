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

  const layout = config.navigation.layout || "classic";
  const isSticky = config.navigation.stickyHeader ?? true;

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

  const brandBlock = (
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
  );

  const navLinkItems = (centered = false) => (
    <nav className={`hidden lg:flex items-center gap-1 text-sm font-medium ${centered ? "justify-center" : ""}`}>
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
  );

  const ctaActions = (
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
        className={`theme-surface inline-flex ${
          layout === "minimal" ? "" : "lg:hidden"
        } h-10 items-center justify-center gap-1.5 rounded-xl border px-2.5 transition-colors`}
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        {layout === "minimal" && <span className="hidden sm:inline text-xs font-semibold">Menu</span>}
      </button>
    </div>
  );

  const drawerBlock = mobileOpen && (
    <div
      className={`theme-surface animate-slide-down border-t ${
        layout === "floating-pill"
          ? "mx-auto mt-2 max-w-6xl rounded-2xl border shadow-xl"
          : "rounded-none"
      } ${layout === "minimal" ? "" : "lg:hidden"}`}
    >
      <nav
        className={`mx-auto max-w-6xl px-4 py-4 flex flex-col gap-1 ${
          layout === "minimal" ? "lg:grid lg:grid-cols-2 lg:gap-2" : ""
        }`}
      >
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
          <div className="theme-border mt-3 pt-3 border-t sm:hidden">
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
  );

  const positionClass = isSticky ? "sticky top-0 z-50" : "relative z-40";

  if (layout === "floating-pill") {
    return (
      <header className={`${positionClass} px-3 sm:px-6 pt-3`}>
        <div className="theme-header mx-auto flex h-14 sm:h-16 max-w-6xl items-center justify-between rounded-2xl border px-4 sm:px-5 backdrop-blur-md shadow-lg">
          {brandBlock}
          {navLinkItems(false)}
          {ctaActions}
        </div>
        {drawerBlock}
      </header>
    );
  }

  if (layout === "centered") {
    const leftStatus = config.hero.showAvailabilityBadge
      ? config.hero.availabilityText
      : config.brand.footerTagline;

    return (
      <header className={`${positionClass} theme-header border-b backdrop-blur-md shadow-sm`}>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex h-14 items-center justify-between gap-4 lg:grid lg:grid-cols-3">
            <div className="hidden lg:flex items-center min-w-0">
              {leftStatus && (
                <span className="theme-text-muted inline-flex items-center gap-2 truncate text-xs font-medium max-w-[230px]">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="truncate">{leftStatus}</span>
                </span>
              )}
            </div>
            <div className="flex justify-start lg:justify-self-center">{brandBlock}</div>
            <div className="flex justify-end lg:justify-self-end">{ctaActions}</div>
          </div>
          <div className="hidden lg:flex justify-center theme-border border-t py-1.5">
            {navLinkItems(true)}
          </div>
        </div>
        {drawerBlock}
      </header>
    );
  }

  if (layout === "minimal") {
    return (
      <header className={`${positionClass} theme-header border-b backdrop-blur-md shadow-sm`}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          {brandBlock}
          {ctaActions}
        </div>
        {drawerBlock}
      </header>
    );
  }

  // Default: "classic"
  return (
    <header className={`${positionClass} theme-header border-b backdrop-blur-md shadow-sm`}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {brandBlock}
        {navLinkItems(false)}
        {ctaActions}
      </div>
      {drawerBlock}
    </header>
  );
}
