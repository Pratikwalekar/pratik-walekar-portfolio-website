"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, XCircle, Ban, Trash2, ExternalLink, Search, ShieldAlert } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth.store";
import { Button } from "@/components/ui/button";
import { ListSkeleton } from "@/components/ui/skeleton";
import { SmoothLoad } from "@/components/ui/smooth-load";

type UserStatus = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";

interface ManagedUser {
  id: string;
  name: string;
  email: string;
  username?: string | null;
  role: "SUPER_ADMIN" | "USER";
  status: UserStatus;
  createdAt: string;
  profile?: { headline?: string; location?: string } | null;
  _count?: {
    projects: number;
    skills: number;
    experiences: number;
    contactMessages: number;
  };
}

export default function AdminUsersPage() {
  const { user: currentUser } = useAuthStore();
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"ALL" | UserStatus>("ALL");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get("/admin/users");
      setUsers(res.data?.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (currentUser?.role === "SUPER_ADMIN") {
      loadUsers();
    } else {
      setLoading(false);
    }
  }, [currentUser?.role, loadUsers]);

  const handleStatusChange = async (id: string, status: UserStatus) => {
    setBusyId(id);
    setError(null);
    try {
      await apiClient.patch(`/admin/users/${id}/status`, { status });
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status } : u)));
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to update user status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete user "${name}" and all of their portfolio data permanently?`)) return;
    setBusyId(id);
    try {
      await apiClient.delete(`/admin/users/${id}`);
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete user.");
    } finally {
      setBusyId(null);
    }
  };

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (statusFilter !== "ALL" && u.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.username || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [users, statusFilter, search]);

  if (currentUser && currentUser.role !== "SUPER_ADMIN") {
    return (
      <div className="max-w-lg rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-amber-600 mb-3" />
        <h2 className="text-lg font-bold text-slate-900">Super Admin Access Required</h2>
        <p className="mt-1 text-sm text-slate-600">Only the Super Admin can approve or manage platform users.</p>
      </div>
    );
  }

  const pendingCount = users.filter((u) => u.status === "PENDING").length;
  const approvedCount = users.filter((u) => u.status === "APPROVED").length;

  const badgeClass: Record<UserStatus, string> = {
    PENDING: "bg-amber-100 text-amber-800 border-amber-200",
    APPROVED: "bg-emerald-100 text-emerald-800 border-emerald-200",
    REJECTED: "bg-red-100 text-red-800 border-red-200",
    SUSPENDED: "bg-slate-200 text-slate-700 border-slate-300"
  };

  return (
    <div className="max-w-6xl space-y-6">
      <div className="pb-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            User Approvals & Access Control
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Approve newly registered creators, suspend accounts, or inspect their live portfolio URLs.
          </p>
        </div>
        <div className="flex gap-3 text-xs font-bold">
          <span className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-amber-800">
            Pending: {pendingCount}
          </span>
          <span className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-800">
            Approved: {approvedCount}
          </span>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}

      {/* Search & Status Filter */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or handle..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", "PENDING", "APPROVED", "SUSPENDED", "REJECTED"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                statusFilter === st
                  ? "bg-indigo-600 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <SmoothLoad loading={loading} fallback={<ListSkeleton count={4} />}>
        {() =>
          filtered.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
              No users match the selected filter.
            </div>
          ) : (
            <div className="space-y-4">
          {filtered.map((u) => (
            <div
              key={u.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-slate-900">{u.name}</h2>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${badgeClass[u.status]}`}>
                    {u.status}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                    {u.role}
                  </span>
                </div>
                <div className="text-xs text-slate-500 break-all">
                  {u.email} {u.username ? `• @${u.username}` : ""} • ID: <span className="font-mono">{u.id}</span>
                </div>
                <div className="flex flex-wrap gap-3 text-xs text-slate-600 pt-1">
                  <span>Projects: <b>{u._count?.projects ?? 0}</b></span>
                  <span>Skills: <b>{u._count?.skills ?? 0}</b></span>
                  <span>Experience: <b>{u._count?.experiences ?? 0}</b></span>
                  {u.status === "APPROVED" && (
                    <Link
                      href={`/u/${u.id}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline"
                    >
                      <span>View Portfolio (/u/{u.id.slice(0, 8)}…)</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              </div>

              {u.role !== "SUPER_ADMIN" && (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {u.status !== "APPROVED" && (
                    <Button
                      size="sm"
                      loading={busyId === u.id}
                      onClick={() => handleStatusChange(u.id, "APPROVED")}
                      className="gap-1 bg-emerald-600 hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Approve</span>
                    </Button>
                  )}
                  {u.status === "APPROVED" && (
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={busyId === u.id}
                      onClick={() => handleStatusChange(u.id, "SUSPENDED")}
                      className="gap-1"
                    >
                      <Ban className="h-3.5 w-3.5" />
                      <span>Suspend</span>
                    </Button>
                  )}
                  {u.status === "PENDING" && (
                    <Button
                      variant="outline"
                      size="sm"
                      loading={busyId === u.id}
                      onClick={() => handleStatusChange(u.id, "REJECTED")}
                      className="gap-1 text-red-600 border-red-200 hover:bg-red-50"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Reject</span>
                    </Button>
                  )}
                  <Button
                    variant="danger"
                    size="sm"
                    loading={busyId === u.id}
                    onClick={() => handleDelete(u.id, u.name)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
            </div>
          ))}
            </div>
          )
        }
      </SmoothLoad>
    </div>
  );
}
