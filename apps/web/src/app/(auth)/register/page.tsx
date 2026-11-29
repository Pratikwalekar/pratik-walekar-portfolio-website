"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdUser, setCreatedUser] = useState<{ id: string; name: string; username?: string } | null>(
    null
  );

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await apiClient.post("/auth/register", {
        name: name.trim(),
        email: email.trim(),
        username: username.trim() || undefined,
        password
      });
      setCreatedUser(res.data?.data?.user || { id: "", name });
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error?.details?.[0]?.message ||
          "Registration failed. Please verify your details."
      );
    } finally {
      setLoading(false);
    }
  };

  if (createdUser) {
    return (
      <div className="text-center space-y-4 py-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Account Pending Approval</h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Welcome, <span className="font-bold text-slate-900">{createdUser.name}</span>! Your portfolio account has been created and is waiting for <span className="font-semibold text-indigo-600">Super Admin</span> approval.
        </p>
        {createdUser.id && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-left text-xs">
            <div className="font-semibold text-slate-700">Your Reserved Portfolio URL (Active once approved):</div>
            <div className="mt-1 font-mono text-indigo-600 break-all">
              /u/{createdUser.id}
            </div>
          </div>
        )}
        <div className="pt-2 flex flex-col gap-2">
          <Link href="/login">
            <Button size="md" className="w-full">Go to Sign In</Button>
          </Link>
          <Link href="/" className="text-xs font-medium text-slate-500 hover:text-indigo-600 pt-1">
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-6 text-center">
        <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 border border-indigo-200">
          Create Your Portfolio
        </span>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">Create User Account</h2>
        <p className="mt-1 text-xs text-slate-500">
          Register to build your own themed portfolio with a unique shareable URL
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-600 font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleRegister} className="flex flex-col gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Morgan"
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-indigo-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@example.com"
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-indigo-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
            Custom Handle (Optional)
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
            placeholder="alex-morgan"
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 font-mono focus:bg-white focus:border-indigo-600 focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-slate-400">
            You will get both an ID link (/u/your-id) and handle link (/u/{username || "handle"}).
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
            Password (min 8 chars) *
          </label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-indigo-600 focus:outline-none"
          />
        </div>

        <Button className="mt-2 w-full py-3" type="submit" loading={loading} loadingText="Creating Account...">
          Create Account →
        </Button>
      </form>

      <div className="mt-5 flex items-center justify-between text-xs border-t border-slate-100 pt-4">
        <Link href="/" className="font-medium text-slate-600 hover:text-indigo-600">
          ← Back to Home
        </Link>
        <Link href="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
          Already have an account? Sign In
        </Link>
      </div>
    </div>
  );
}
