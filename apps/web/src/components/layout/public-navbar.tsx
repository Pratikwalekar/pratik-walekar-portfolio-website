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
  const [scrolled, setScrolled] = useState(false);

  const layout = config.navigation.layout || "classic";
  const isSticky = config.navigation.stickyHeader ?? true;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
            data-active={active ? "true" : undefined}
            className={`nav-link-smooth rounded-lg px-3 py-1.5 whitespace-nowrap hover:-translate-y-0.5 active:scale-[0.98] ${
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
          <Button
            variant="primary"
            size="sm"
            className="whitespace-nowrap transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
          >
            Create Portfolio
          </Button>
        </Link>
      )}
      {config.brand.showCmsPortalButton && (
        <Link href="/login" className="hidden sm:inline-flex group">
          <Button
            variant="secondary"
            size="sm"
            className="gap-1.5 whitespace-nowrap transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
          >
            <span>{config.brand.cmsButtonLabel || "CMS Portal"}</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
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
        } h-10 items-center justify-center gap-1.5 rounded-xl border px-2.5 transition-all duration-200 hover:border-[var(--accent-border)] hover:scale-[1.03] active:scale-95`}
      >
        <span className="relative flex h-5 w-5 items-center justify-center">
          <Menu
            className={`absolute h-5 w-5 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              mobileOpen ? "rotate-90 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100"
            }`}
          />
          <X
            className={`absolute h-5 w-5 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              mobileOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-75 opacity-0"
            }`}
          />
        </span>
        {layout === "minimal" && <span className="hidden sm:inline text-xs font-semibold">Menu</span>}
      </button>
    </div>
  );

  const drawerBlock = (
    <div
      aria-hidden={!mobileOpen}
      className={`grid transition-[grid-template-rows,opacity,transform,visibility] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        layout === "minimal" ? "" : "lg:hidden"
      } ${
        mobileOpen
          ? "grid-rows-[1fr] opacity-100 translate-y-0 visible"
          : "grid-rows-[0fr] opacity-0 -translate-y-2 invisible pointer-events-none"
      }`}
    >
      <div className="min-h-0 overflow-hidden">
        <div className={layout === "floating-pill" ? "pt-2" : ""}>
          <div
            className={`theme-surface border-t ${
              layout === "floating-pill" ? "mx-auto max-w-6xl rounded-2xl border shadow-xl" : "rounded-none"
            }`}
          >
            <nav
              className={`mx-auto max-w-6xl px-4 py-4 flex flex-col gap-1 ${
                layout === "minimal" ? "lg:grid lg:grid-cols-2 lg:gap-2" : ""
              }`}
            >
              {navLinks.map((link, idx) => {
                const active = isActive(link.href, link.isHome);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    tabIndex={mobileOpen ? undefined : -1}
                    style={{ transitionDelay: mobileOpen ? `${idx * 25}ms` : "0ms" }}
                    className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                      mobileOpen ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"
                    } ${
                      active
                        ? "theme-accent-soft border font-semibold"
                        : "theme-text-main hover:bg-[var(--accent-soft)]/50 hover:translate-x-1"
                    }`}
                  >
                    <span>{link.label}</span>
                    {active && <span className="theme-accent-bg h-2 w-2 rounded-full" />}
                  </Link>
                );
              })}

              {config.brand.showCmsPortalButton && (
                <div className="theme-border mt-3 pt-3 border-t sm:hidden">
                  <Link href="/login" tabIndex={mobileOpen ? undefined : -1} className="block">
                    <Button variant="primary" size="md" className="w-full gap-1.5">
                      <span>{config.brand.cmsButtonLabel || "CMS Portal"}</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              )}
            </nav>
          </div>
        </div>
      </div>
    </div>
  );

  const positionClass = isSticky ? "sticky top-0 z-50" : "relative z-40";
  const barHeaderClass = `${positionClass} animate-header-enter theme-header border-b transition-all duration-300 ${
    scrolled ? "backdrop-blur-xl shadow-md" : "backdrop-blur-md shadow-sm"
  }`;

  if (layout === "floating-pill") {
    return (
      <header
        key={layout}
        className={`${positionClass} animate-header-enter px-3 sm:px-6 transition-[padding] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          scrolled ? "pt-2" : "pt-3"
        }`}
      >
        <div
          className={`theme-header mx-auto flex h-14 sm:h-16 max-w-6xl items-center justify-between rounded-2xl border px-4 sm:px-5 transition-all duration-300 ${
            scrolled ? "backdrop-blur-xl shadow-xl" : "backdrop-blur-md shadow-lg"
          }`}
        >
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
      <header key={layout} className={barHeaderClass}>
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
      <header key={layout} className={barHeaderClass}>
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
    <header key={layout} className={barHeaderClass}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {brandBlock}
        {navLinkItems(false)}
        {ctaActions}
      </div>
      {drawerBlock}
    </header>
  );
}
