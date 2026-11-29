"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FolderKanban,
  Cpu,
  Briefcase,
  GraduationCap,
  BadgeCheck,
  Award,
  MessageSquareQuote,
  Mail,
  Sparkles,
  ArrowRight,
  Copy,
  Check,
  ExternalLink,
  Users,
  Palette
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth.store";
import { Button } from "@/components/ui/button";
import { SmoothLoad } from "@/components/ui/smooth-load";

interface DashboardStats {
  projectsCount: number;
  skillsCount: number;
  experienceCount: number;
  educationCount: number;
  certificationsCount: number;
  achievementsCount: number;
  testimonialsCount: number;
  unreadMessages: number;
  pendingUsersCount?: number;
  totalUsersCount?: number;
  themesCount?: number;
}

export default function AdminDashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedHandle, setCopiedHandle] = useState(false);

  useEffect(() => {
    apiClient
      .get("/dashboard/stats")
      .then((res) => setStats(res.data?.data || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const idUrl = user?.id ? `${origin}/u/${user.id}` : "";
  const handleUrl = user?.username ? `${origin}/u/${user.username}` : "";

  const copyText = (val: string, which: "id" | "handle") => {
    navigator.clipboard?.writeText(val);
    if (which === "id") {
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } else {
      setCopiedHandle(true);
      setTimeout(() => setCopiedHandle(false), 1800);
    }
  };

  const cards = [
    { label: "Projects", count: stats?.projectsCount ?? 0, href: "/admin/projects", icon: FolderKanban, tone: "text-indigo-600 bg-indigo-50" },
    { label: "Skills", count: stats?.skillsCount ?? 0, href: "/admin/skills", icon: Cpu, tone: "text-violet-600 bg-violet-50" },
    { label: "Experience", count: stats?.experienceCount ?? 0, href: "/admin/experience", icon: Briefcase, tone: "text-sky-600 bg-sky-50" },
    { label: "Education", count: stats?.educationCount ?? 0, href: "/admin/education", icon: GraduationCap, tone: "text-emerald-600 bg-emerald-50" },
    { label: "Certifications", count: stats?.certificationsCount ?? 0, href: "/admin/certifications", icon: BadgeCheck, tone: "text-amber-600 bg-amber-50" },
    { label: "Achievements", count: stats?.achievementsCount ?? 0, href: "/admin/achievements", icon: Award, tone: "text-rose-600 bg-rose-50" },
    { label: "Testimonials", count: stats?.testimonialsCount ?? 0, href: "/admin/testimonials", icon: MessageSquareQuote, tone: "text-teal-600 bg-teal-50" },
    { label: "Unread Messages", count: stats?.unreadMessages ?? 0, href: "/admin/messages", icon: Mail, tone: "text-red-600 bg-red-50" }
  ];

  return (
    <div className="max-w-6xl space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Welcome back, {user?.name || "Creator"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your portfolio details, theme, and share your unique live portfolio URL anywhere.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/settings">
            <Button variant="secondary" size="sm">
              🎨 Themes & Site CMS
            </Button>
          </Link>
          <Link href="/admin/resume">
            <Button variant="secondary" size="sm" className="gap-1.5">
              <Sparkles className="h-4 w-4 text-violet-600" />
              <span>1-Click AI Resume</span>
            </Button>
          </Link>
          <Link href="/admin/projects/new">
            <Button size="sm">+ New Project</Button>
          </Link>
        </div>
      </div>

      {/* Unique Shareable Portfolio URL Banner */}
      {idUrl && (
        <div className="rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-violet-50 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="inline-block rounded-full bg-indigo-600 px-3 py-0.5 text-[11px] font-bold text-white">
                Your Unique Portfolio URL
              </span>
              <h2 className="mt-2 text-lg font-bold text-slate-900">
                Share this link on your resume, LinkedIn, or GitHub
              </h2>
              <p className="text-xs text-slate-600">
                Anyone clicking your URL is taken directly to your live, themed portfolio website.
              </p>
            </div>
            <Link href={`/u/${user?.id}`} target="_blank" className="shrink-0">
              <Button size="md" className="gap-1.5">
                <span>Open My Portfolio</span>
                <ExternalLink className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-white px-3.5 py-2.5">
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase text-slate-400">Unique ID Link</div>
                <div className="text-xs font-mono font-semibold text-indigo-700 truncate">{idUrl}</div>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => copyText(idUrl, "id")}
                className="gap-1 shrink-0"
              >
                {copiedId ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedId ? "Copied!" : "Copy"}</span>
              </Button>
            </div>

            {handleUrl && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-white px-3.5 py-2.5">
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Custom Handle Link</div>
                  <div className="text-xs font-mono font-semibold text-indigo-700 truncate">{handleUrl}</div>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => copyText(handleUrl, "handle")}
                  className="gap-1 shrink-0"
                >
                  {copiedHandle ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedHandle ? "Copied!" : "Copy"}</span>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUPER_ADMIN Governance Strip */}
      {user?.role === "SUPER_ADMIN" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href="/admin/users"
            className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 shadow-sm flex items-center justify-between hover:border-amber-300 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500 text-white">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  Super Admin • User Approvals
                </div>
                <div className="text-lg font-extrabold text-slate-900">
                  <SmoothLoad
                    loading={loading}
                    minLoaderMs={200}
                    fallback={<span className="inline-block h-6 w-36 animate-shimmer rounded-lg align-middle" />}
                  >
                    <span>
                      {stats?.pendingUsersCount ?? 0} Pending / {stats?.totalUsersCount ?? 0} Total
                    </span>
                  </SmoothLoad>
                </div>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-amber-700" />
          </Link>

          <Link
            href="/admin/themes"
            className="rounded-2xl border border-violet-200 bg-violet-50/70 p-5 shadow-sm flex items-center justify-between hover:border-violet-300 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600 text-white">
                <Palette className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-violet-800">
                  Super Admin • Theme Studio
                </div>
                <div className="text-lg font-extrabold text-slate-900">
                  <SmoothLoad
                    loading={loading}
                    minLoaderMs={200}
                    fallback={<span className="inline-block h-6 w-32 animate-shimmer rounded-lg align-middle" />}
                  >
                    <span>{stats?.themesCount ?? 6} Platform Themes</span>
                  </SmoothLoad>
                </div>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-violet-700" />
          </Link>
        </div>
      )}

      {/* User Portfolio Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
              </div>
              <div className="mt-4 text-2xl sm:text-3xl font-extrabold text-slate-900">
                <SmoothLoad
                  loading={loading}
                  minLoaderMs={200}
                  fallback={<span className="inline-block h-8 w-12 animate-shimmer rounded-lg align-middle" />}
                >
                  <span>{card.count}</span>
                </SmoothLoad>
              </div>
              <div className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                {card.label}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
