"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth.store";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    router.prefetch("/admin");
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setRedirecting(false);
    setError(null);

    try {
      const res = await apiClient.post("/auth/login", { email, password });
      const { user, tokens } = res.data.data;
      setAuth(user, tokens.accessToken);
      setRedirecting(true);
      router.replace("/admin");
    } catch (err: any) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error?.details?.[0]?.message ||
        "Login failed. Please check credentials or ensure API server is active.";
      setError(message);
      setRedirecting(false);
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="mb-6 text-center">
        <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 border border-indigo-200">
          Portfolio CMS Portal
        </span>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">Sign In to Your Studio</h2>
        <p className="mt-1 text-xs text-slate-500">
          Manage your portfolio content, theme, and unique shareable URL
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-600 font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="flex flex-col gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
            Email Address
          </label>
          <input
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600 transition-colors"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
            Password
          </label>
          <input
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600 transition-colors"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            placeholder="••••••••"
          />
        </div>

        <Button
          className="mt-2 w-full py-3"
          type="submit"
          loading={loading}
          loadingText={redirecting ? "Opening Dashboard..." : "Authenticating..."}
        >
          Sign In to CMS →
        </Button>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs">
        <Link href="/" className="font-medium text-slate-600 hover:text-indigo-600 transition-colors">
          ← Back to Portfolio
        </Link>
        <Link href="/register" className="font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
          Create Account →
        </Link>
        <Link href="/forgot-password" className="font-medium text-slate-500 hover:text-indigo-600 transition-colors">
          Forgot password?
        </Link>
      </div>
    </div>
  );
}
