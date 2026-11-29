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
  ArrowRight
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";

interface DashboardStats {
  projectsCount: number;
  skillsCount: number;
  experienceCount: number;
  educationCount: number;
  certificationsCount: number;
  achievementsCount: number;
  testimonialsCount: number;
  unreadMessages: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get("/dashboard/stats")
      .then((res) => setStats(res.data?.data || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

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
            Admin Overview Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor portfolio metrics and jump directly into any CMS manager.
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
              <span>AI Resume Import</span>
            </Button>
          </Link>
          <Link href="/admin/projects/new">
            <Button size="sm">+ New Project</Button>
          </Link>
        </div>
      </div>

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
                {loading ? "—" : card.count}
              </div>
              <div className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                {card.label}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-violet-50 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Quick Setup with AI Resume Parser</h2>
          <p className="mt-1 text-sm text-slate-600 max-w-xl">
            Upload your PDF resume to populate your profile, skills, experience, education, certifications, and projects automatically.
          </p>
        </div>
        <Link href="/admin/resume" className="shrink-0">
          <Button size="md" className="gap-2">
            <Sparkles className="h-4 w-4" />
            <span>Open Resume Importer</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}
