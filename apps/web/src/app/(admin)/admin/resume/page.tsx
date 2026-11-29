"use client";

import React, { useState } from "react";
import Link from "next/link";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";

interface ExtractedData {
  profile?: {
    name?: string;
    headline?: string;
    bio?: string;
    email?: string;
    phone?: string;
    location?: string;
    socialLinks?: { platform: string; url: string }[];
  };
  skills?: { name: string; category: string; proficiency: number }[];
  experience?: {
    role: string;
    company: string;
    location?: string;
    startDate: string;
    endDate?: string | null;
    current: boolean;
    highlights: string[];
  }[];
  education?: {
    institution: string;
    degree: string;
    field: string;
    startDate: string;
    endDate?: string | null;
    grade?: string;
  }[];
  certifications?: {
    title: string;
    issuer: string;
    issueDate?: string;
  }[];
  projects?: {
    title: string;
    slug: string;
    tagline: string;
    description: string;
    techStack: string[];
    liveUrl?: string;
    githubUrl?: string;
    featured?: boolean;
  }[];
}

export default function ResumeParserPage() {
  const [file, setFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState("");
  const [activeTab, setActiveTab] = useState<"upload" | "text">("upload");

  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [syncSummary, setSyncSummary] = useState<any | null>(null);

  const handleParse = async () => {
    setParsing(true);
    setError(null);
    setSyncSummary(null);

    try {
      const formData = new FormData();
      if (activeTab === "upload" && file) {
        formData.append("resume", file);
      } else if (activeTab === "text" && rawText.trim()) {
        formData.append("text", rawText);
      } else {
        throw new Error("Please select a resume file or paste resume text.");
      }

      const res = await apiClient.post("/resume/parse", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      setExtractedData(res.data.data);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to parse resume with Gemini AI. Ensure GEMINI_API_KEY is configured."
      );
    } finally {
      setParsing(false);
    }
  };

  const handleApplyToDatabase = async () => {
    if (!extractedData) return;
    setSaving(true);
    setError(null);

    try {
      const res = await apiClient.post("/resume/apply", extractedData);
      setSyncSummary(res.data.data);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to synchronize resume data to database."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl">
      {/* Header */}
      <div className="pb-6 border-b border-slate-200">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700 shadow-sm mb-3">
          <span>✨</span> Powered by Google Gemini
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          AI Resume Extractor & Auto-Populate
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Upload your resume or paste its text. Gemini AI will automatically extract your profile, skills, experience, education, and projects, mapping them straight into your portfolio database.
        </p>
      </div>

      {/* API Key Notice */}
      <div className="mt-6 rounded-2xl border border-indigo-200/80 bg-indigo-50/50 p-4 text-xs text-indigo-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
        <div>
          <span className="font-bold text-indigo-900">Gemini AI Setup:</span> Make sure your{" "}
          <code className="bg-white px-2 py-0.5 rounded border border-indigo-200 font-mono text-indigo-700">
            GEMINI_API_KEY
          </code>{" "}
          is placed in your root <code className="bg-white px-1.5 py-0.5 rounded font-mono">.env</code> file.
        </div>
        <a
          href="https://aistudio.google.com"
          target="_blank"
          rel="noreferrer"
          className="font-bold text-indigo-600 hover:text-indigo-800 underline shrink-0"
        >
          Get Free Key at Google AI Studio ↗
        </a>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}

      {syncSummary && (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-sm text-emerald-950 shadow-sm">
          <div className="flex items-center gap-2 font-bold text-emerald-800 text-base">
            <span>🎉</span>
            <span>Resume Data Successfully Added to Portfolio Database!</span>
          </div>
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-xl bg-white p-3 border border-emerald-200/60 shadow-xs">
              <div className="text-slate-500">Skills Added</div>
              <div className="text-xl font-extrabold text-slate-900 mt-0.5">{syncSummary.skillsAdded}</div>
            </div>
            <div className="rounded-xl bg-white p-3 border border-emerald-200/60 shadow-xs">
              <div className="text-slate-500">Experience Added</div>
              <div className="text-xl font-extrabold text-slate-900 mt-0.5">{syncSummary.experienceAdded}</div>
            </div>
            <div className="rounded-xl bg-white p-3 border border-emerald-200/60 shadow-xs">
              <div className="text-slate-500">Education Added</div>
              <div className="text-xl font-extrabold text-slate-900 mt-0.5">{syncSummary.educationAdded}</div>
            </div>
            <div className="rounded-xl bg-white p-3 border border-emerald-200/60 shadow-xs">
              <div className="text-slate-500">Projects Added</div>
              <div className="text-xl font-extrabold text-indigo-600 mt-0.5">{syncSummary.projectsAdded}</div>
            </div>
          </div>
          <div className="mt-4 flex gap-3">
            <Link href="/admin/projects">
              <Button size="sm">Manage Extracted Projects →</Button>
            </Link>
            <Link href="/projects" target="_blank">
              <Button variant="secondary" size="sm">View Public Showcase ↗</Button>
            </Link>
          </div>
        </div>
      )}

      {/* Input Section */}
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm">
        <div className="flex flex-wrap border-b border-slate-200 mb-6 gap-4 sm:gap-6">
          <button
            onClick={() => setActiveTab("upload")}
            className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
              activeTab === "upload"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Upload Resume File (PDF / TXT)
          </button>
          <button
            onClick={() => setActiveTab("text")}
            className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
              activeTab === "text"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Paste Resume Text
          </button>
        </div>

        {activeTab === "upload" ? (
          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 tracking-wider mb-2">
              Select Resume Document (PDF preferred)
            </label>
            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center hover:border-indigo-400 transition-colors bg-slate-50/50">
              <input
                type="file"
                accept=".pdf,.txt,.docx"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
              />
              <p className="mt-2 text-xs text-slate-400">
                {file ? `Selected file: ${file.name}` : "Supports PDF, TXT or DOCX files up to 10MB"}
              </p>
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 tracking-wider mb-2">
              Paste Complete Resume Raw Text
            </label>
            <textarea
              rows={8}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste the text from your resume here (Contact, Experience, Skills, Education, Projects)..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-4 text-xs font-mono text-slate-800 focus:bg-white focus:border-indigo-600 focus:outline-none"
            />
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <Button
            size="lg"
            onClick={handleParse}
            disabled={parsing || (activeTab === "upload" && !file) || (activeTab === "text" && !rawText.trim())}
            className="gap-2 shadow-indigo-300/40"
          >
            {parsing ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <span>Gemini AI is Analyzing Resume...</span>
              </>
            ) : (
              <>
                <span>✨</span>
                <span>Extract Data with Gemini AI</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Extracted Preview & Confirmation Section */}
      {extractedData && (
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                Extraction Complete
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Review Structured Resume Data
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Verify the extracted fields below, then click "Auto-Save to Portfolio" to update the database.
              </p>
            </div>

            <Button
              size="lg"
              onClick={handleApplyToDatabase}
              disabled={saving}
              className="gap-2 bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200"
            >
              {saving ? "Saving to Database..." : "Auto-Save to Portfolio Database →"}
            </Button>
          </div>

          <div className="mt-8 space-y-8">
            {/* 1. Profile Info */}
            {extractedData.profile && (
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-3 flex items-center gap-2">
                  <span>👤</span> Personal & Profile Info
                </h3>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div><span className="font-semibold text-slate-500">Name:</span> <span className="text-slate-900 font-bold">{extractedData.profile.name}</span></div>
                    <div><span className="font-semibold text-slate-500">Headline:</span> <span className="text-slate-900">{extractedData.profile.headline}</span></div>
                    <div><span className="font-semibold text-slate-500">Email:</span> <span className="text-slate-900">{extractedData.profile.email}</span></div>
                    <div><span className="font-semibold text-slate-500">Location:</span> <span className="text-slate-900">{extractedData.profile.location}</span></div>
                  </div>
                  <div><span className="font-semibold text-slate-500">Bio Summary:</span> <p className="mt-1 text-slate-700 leading-relaxed">{extractedData.profile.bio}</p></div>
                </div>
              </div>
            )}

            {/* 2. Skills */}
            {extractedData.skills && extractedData.skills.length > 0 && (
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-3 flex items-center gap-2">
                  <span>⚡</span> Extracted Skills ({extractedData.skills.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {extractedData.skills.map((s, idx) => (
                    <span
                      key={idx}
                      className="rounded-lg bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-semibold text-indigo-700 flex items-center gap-1.5"
                    >
                      <span>{s.name}</span>
                      <span className="text-[10px] text-indigo-400 font-mono">({s.proficiency}%)</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Projects */}
            {extractedData.projects && extractedData.projects.length > 0 && (
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-3 flex items-center gap-2">
                  <span>🚀</span> Extracted Projects ({extractedData.projects.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {extractedData.projects.map((p, idx) => (
                    <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                      <div className="font-bold text-slate-900">{p.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{p.tagline}</div>
                      <div className="mt-3 flex flex-wrap gap-1">
                        {(p.techStack || []).map((t, tIdx) => (
                          <span key={tIdx} className="rounded bg-white px-2 py-0.5 text-[10px] border border-slate-200 text-slate-700">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. Experience */}
            {extractedData.experience && extractedData.experience.length > 0 && (
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-3 flex items-center gap-2">
                  <span>💼</span> Experience Timeline ({extractedData.experience.length})
                </h3>
                <div className="space-y-3">
                  {extractedData.experience.map((exp, idx) => (
                    <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 font-bold text-slate-900">
                        <span>{exp.role} @ {exp.company}</span>
                        <span className="text-slate-500 font-normal">{exp.startDate} – {exp.endDate || "Present"}</span>
                      </div>
                      <ul className="mt-2 list-disc pl-4 space-y-1 text-slate-600">
                        {(exp.highlights || []).slice(0, 3).map((h, hIdx) => (
                          <li key={hIdx}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Education & Certifications */}
            {extractedData.education && extractedData.education.length > 0 && (
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-3 flex items-center gap-2">
                  <span>🎓</span> Education
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {extractedData.education.map((edu, idx) => (
                    <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                      <div className="font-bold text-slate-900">{edu.degree} in {edu.field}</div>
                      <div className="text-slate-500 mt-1">{edu.institution} ({edu.startDate} – {edu.endDate || "Present"})</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
