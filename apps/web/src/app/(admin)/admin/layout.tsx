"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, ExternalLink, LogOut, Sparkles, ShieldCheck, Copy, Check } from "lucide-react";
import { useAuthStore } from "@/stores/auth.store";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { ThemeLoader } from "@/components/ui/theme-loader";
import { PageTransition } from "@/components/ui/page-transition";

interface NavItem {
  label: string;
  href: string;
  ai?: boolean;
  highlight?: boolean;
  superAdminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/admin" },
  { label: "User Approvals", href: "/admin/users", superAdminOnly: true, highlight: true },
  { label: "Theme Studio", href: "/admin/themes", superAdminOnly: true, highlight: true },
  { label: "Profile & Social", href: "/admin/profile" },
  { label: "AI Resume Builder", href: "/admin/resume", ai: true },
  { label: "Projects CMS", href: "/admin/projects" },
  { label: "Skills", href: "/admin/skills" },
  { label: "Experience", href: "/admin/experience" },
  { label: "Education", href: "/admin/education" },
  { label: "Certifications", href: "/admin/certifications" },
  { label: "Achievements", href: "/admin/achievements" },
  { label: "Testimonials", href: "/admin/testimonials" },
  { label: "Contact Inbox", href: "/admin/messages" },
  { label: "Themes & Site CMS", href: "/admin/settings", highlight: true }
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, token, setAuth, logout } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMounted(true);
    const localToken = localStorage.getItem("access_token");
    if (!localToken && !token) {
      router.push("/login");
      return;
    }

    if (localToken) {
      apiClient
        .get("/auth/me")
        .then((res) => {
          if (res.data?.data) {
            setAuth(res.data.data, localToken);
          }
        })
        .catch(() => {
          logout();
          router.push("/login");
        });
    }
  }, [token, router, setAuth, logout]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const visibleNavItems = NAV_ITEMS.filter((item) => !item.superAdminOnly || isSuperAdmin);
  const myPortfolioPath = user?.id ? `/u/${user.id}` : "/";

  const handleCopyLink = () => {
    if (!user?.id) return;
    const fullUrl = `${window.location.origin}/u/${user.id}`;
    navigator.clipboard?.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const currentTitle =
    visibleNavItems.find((item) =>
      item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href)
    )?.label || "Portfolio Studio";

  if (!mounted) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <ThemeLoader size="lg" />
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <div className="flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white font-extrabold text-xs shadow-sm shadow-indigo-200">
              CMS
            </span>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">Portfolio Studio</h2>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/70 p-3 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-indigo-700">
              {isSuperAdmin ? "Super Admin" : "Portfolio Creator"}
            </span>
            {isSuperAdmin && <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" />}
          </div>
          <div className="text-xs font-bold text-slate-900 truncate">{user?.name || "Loading..."}</div>
          {user?.id && (
            <div className="flex items-center justify-between gap-1 pt-1 border-t border-indigo-200/50">
              <span className="text-[10px] font-mono text-indigo-700 truncate">/u/{user.id}</span>
              <button
                type="button"
                onClick={handleCopyLink}
                title="Copy my unique portfolio link"
                className="text-indigo-600 hover:text-indigo-800 shrink-0"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
          )}
        </div>

        <nav className="mt-5 flex flex-col gap-1 text-sm font-medium">
          {visibleNavItems.map((item) => {
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between rounded-xl px-3 py-2.5 transition-all ${
                  isActive
                    ? "bg-indigo-600 text-white font-semibold shadow-sm shadow-indigo-200"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                } ${item.ai && !isActive ? "bg-violet-50 text-violet-700 border border-violet-200/60" : ""} ${
                  item.superAdminOnly && !isActive ? "bg-amber-50/70 text-amber-900 border border-amber-200/60" : ""
                }`}
              >
                <span className="truncate">{item.label}</span>
                {item.ai && (
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] rounded-full px-2 py-0.5 font-bold shadow-sm ${
                      isActive ? "bg-white/20 text-white" : "bg-violet-600 text-white"
                    }`}
                  >
                    <Sparkles className="h-2.5 w-2.5" />
                    AI
                  </span>
                )}
                {item.superAdminOnly && (
                  <span
                    className={`text-[10px] rounded-full px-2 py-0.5 font-bold ${
                      isActive ? "bg-white/20 text-white" : "bg-amber-200/70 text-amber-900"
                    }`}
                  >
                    Admin
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 border-t border-slate-200 pt-4 flex flex-col gap-2.5">
        <Link
          href={myPortfolioPath}
          target="_blank"
          className="text-xs text-slate-600 hover:text-indigo-600 font-medium flex items-center justify-between px-1 py-1"
        >
          <span>Open My Portfolio</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <Button variant="secondary" size="sm" onClick={handleLogout} className="w-full gap-1.5">
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-slate-200 bg-white/95 backdrop-blur-md px-4 lg:hidden">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open admin menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-bold text-sm text-slate-900 truncate">{currentTitle}</span>
        </div>
        <Link
          href={myPortfolioPath}
          target="_blank"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-indigo-600 shrink-0"
        >
          <span>My Site</span>
          <ExternalLink className="h-3 w-3" />
        </Link>
      </header>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-slate-200 bg-white shadow-xl transition-transform duration-200 ease-out overflow-y-auto lg:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>

      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-slate-200 bg-white shadow-sm overflow-y-auto">
        <div className="w-full">{sidebarContent}</div>
      </aside>

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-10 bg-slate-50">
        <PageTransition>{children}</PageTransition>
      </main>
    </div>
  );
}
