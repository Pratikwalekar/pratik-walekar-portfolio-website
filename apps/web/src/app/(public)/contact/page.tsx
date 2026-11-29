"use client";

import React, { useEffect, useState } from "react";
import { Mail, MapPin, Send, CheckCircle2, ExternalLink } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/portfolio/section-header";
import { useSiteConfig } from "@/components/providers/site-config-provider";

interface ProfileInfo {
  location?: string | null;
  user?: { name?: string; email?: string };
  socialLinks?: { id: string; platform: string; url: string }[];
}

export default function ContactPage() {
  const { config, portfolioIdentifier, portfolioData } = useSiteConfig();
  const pageCfg = config.pages.contact;

  const [profile, setProfile] = useState<ProfileInfo | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (portfolioIdentifier) {
      if (portfolioData) {
        setProfile(portfolioData.profile || { user: portfolioData.user });
      }
      return;
    }
    apiClient
      .get("/profile")
      .then((res) => setProfile(res.data?.data || null))
      .catch(() => {});
  }, [portfolioIdentifier, portfolioData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }
    if (subject.trim().length < 3) {
      setError("Subject must be at least 3 characters.");
      return;
    }
    if (message.trim().length < 10) {
      setError("Message must be at least 10 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = portfolioIdentifier ? `/portfolio/${portfolioIdentifier}/contact` : "/contact";
      await apiClient.post(endpoint, {
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim()
      });
      setSubmitted(true);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error?.details?.[0]?.message ||
          "Could not send message. Please check your details and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const displayEmail =
    pageCfg.contactEmailOverride?.trim() || profile?.user?.email || "superadmin@portfolio.com";

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12 sm:py-20">
      <SectionHeader badge={pageCfg.badge} title={pageCfg.title} description={pageCfg.description} />

      <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-6">
          <div className="theme-surface border p-6 shadow-sm space-y-5">
            <h2 className="theme-text-main text-base font-bold">
              {pageCfg.directChannelsTitle || "Direct Channels"}
            </h2>

            <div className="theme-text-muted space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <div className="theme-accent-soft flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border">
                  <Mail className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold uppercase opacity-70">Email</div>
                  <div className="theme-text-main font-medium break-all">{displayEmail}</div>
                </div>
              </div>

              {profile?.location && (
                <div className="flex items-start gap-3">
                  <div className="theme-accent-soft flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase opacity-70">Location</div>
                    <div className="theme-text-main font-medium">{profile.location}</div>
                  </div>
                </div>
              )}
            </div>

            {profile?.socialLinks && profile.socialLinks.length > 0 && (
              <div className="theme-border pt-4 border-t">
                <div className="theme-text-muted text-xs font-semibold uppercase mb-3">Social Profiles</div>
                <div className="flex flex-wrap gap-2">
                  {profile.socialLinks.map((s) => (
                    <a
                      key={s.id}
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="theme-muted inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:opacity-80"
                    >
                      <span>{s.platform}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="theme-surface border p-6 sm:p-8 shadow-sm">
            {submitted ? (
              <div className="py-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="theme-text-main mt-4 text-xl font-bold">{pageCfg.successTitle}</h3>
                <p className="theme-text-muted mt-2 text-sm max-w-md mx-auto">
                  {pageCfg.successMessage}
                </p>
                <div className="mt-6">
                  <Button variant="secondary" onClick={() => setSubmitted(false)}>
                    Send Another Message
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="rounded-xl border border-red-300/60 bg-red-500/10 p-3.5 text-xs sm:text-sm font-medium text-red-500">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="theme-text-main block text-xs font-semibold uppercase tracking-wider">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jane Doe"
                      className="theme-input mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="theme-text-main block text-xs font-semibold uppercase tracking-wider">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jane@company.com"
                      className="theme-input mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="theme-text-main block text-xs font-semibold uppercase tracking-wider">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Project Inquiry / Engineering Role"
                    className="theme-input mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="theme-text-main block text-xs font-semibold uppercase tracking-wider">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell me a little about your project, timeline, or opportunity..."
                    className="theme-input mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  loading={submitting}
                  loadingText="Sending..."
                  className="w-full sm:w-auto gap-2"
                >
                  <Send className="h-4 w-4" />
                  <span>{pageCfg.submitButtonLabel || "Send Message"}</span>
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
