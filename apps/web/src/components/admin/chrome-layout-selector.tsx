"use client";

import React from "react";
import {
  FOOTER_LAYOUT_OPTIONS,
  FooterLayout,
  NAVBAR_LAYOUT_OPTIONS,
  NavbarLayout
} from "@/lib/site-config";

function NavbarWireframe({ id, active }: { id: NavbarLayout; active: boolean }) {
  const accent = active ? "bg-indigo-600/85" : "bg-slate-400/75";
  const bar = active ? "bg-indigo-50 border-indigo-300" : "bg-slate-50 border-slate-200";
  const muted = "bg-slate-300";

  if (id === "centered") {
    return (
      <div className={`w-full rounded-lg border p-2 space-y-1.5 ${bar}`}>
        <div className="flex items-center justify-between">
          <span className="h-2 w-8 rounded bg-slate-200" />
          <span className={`h-2.5 w-12 rounded ${accent}`} />
          <span className={`h-2.5 w-7 rounded ${accent}`} />
        </div>
        <div className="flex items-center justify-center gap-1.5 border-t border-slate-200/80 pt-1.5">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`h-1.5 w-5 rounded ${i === 0 ? accent : muted}`} />
          ))}
        </div>
      </div>
    );
  }

  if (id === "floating-pill") {
    return (
      <div className="w-full rounded-lg bg-slate-100/80 p-2">
        <div className={`flex items-center justify-between rounded-full border px-2.5 py-1.5 shadow-xs ${bar}`}>
          <span className={`h-2.5 w-6 rounded-full ${accent}`} />
          <div className="flex items-center gap-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className={`h-1.5 w-4 rounded-full ${i === 0 ? accent : muted}`} />
            ))}
          </div>
          <span className={`h-2.5 w-6 rounded-full ${accent}`} />
        </div>
      </div>
    );
  }

  if (id === "minimal") {
    return (
      <div className={`w-full rounded-lg border px-2.5 py-2.5 flex items-center justify-between ${bar}`}>
        <span className={`h-2.5 w-10 rounded ${accent}`} />
        <div className="flex items-center gap-1.5">
          <span className={`h-2.5 w-7 rounded ${accent}`} />
          <span className="h-3.5 w-3.5 rounded border border-slate-300 bg-white flex flex-col items-center justify-center gap-0.5 p-0.5">
            <span className="h-0.5 w-2 bg-slate-500 rounded" />
            <span className="h-0.5 w-2 bg-slate-500 rounded" />
          </span>
        </div>
      </div>
    );
  }

  // "classic"
  return (
    <div className={`w-full rounded-lg border px-2.5 py-2.5 flex items-center justify-between ${bar}`}>
      <span className={`h-2.5 w-8 rounded ${accent}`} />
      <div className="flex items-center gap-1">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-1.5 w-4 rounded ${i === 0 ? accent : muted}`} />
        ))}
      </div>
      <span className={`h-2.5 w-7 rounded ${accent}`} />
    </div>
  );
}

function FooterWireframe({ id, active }: { id: FooterLayout; active: boolean }) {
  const accent = active ? "bg-indigo-600/85" : "bg-slate-400/75";
  const bar = active ? "bg-indigo-50 border-indigo-300" : "bg-slate-50 border-slate-200";
  const muted = "bg-slate-300";

  if (id === "multi-column") {
    return (
      <div className={`w-full rounded-lg border p-2 space-y-1.5 ${bar}`}>
        <div className="grid grid-cols-3 gap-2">
          <div className="space-y-1">
            <span className={`block h-2 w-8 rounded ${accent}`} />
            <span className={`block h-1.5 w-full rounded ${muted}`} />
          </div>
          <div className="space-y-1">
            <span className={`block h-1.5 w-6 rounded ${muted}`} />
            <span className={`block h-1.5 w-8 rounded ${muted}`} />
          </div>
          <div className="space-y-1">
            <span className={`block h-1.5 w-6 rounded ${muted}`} />
            <span className={`block h-2 w-8 rounded ${accent}`} />
          </div>
        </div>
        <div className="border-t border-slate-200/70 pt-1">
          <span className={`block h-1 w-12 rounded ${muted}`} />
        </div>
      </div>
    );
  }

  if (id === "centered-minimal") {
    return (
      <div className={`w-full rounded-lg border p-2 flex flex-col items-center gap-1.5 ${bar}`}>
        <span className={`h-2 w-10 rounded ${accent}`} />
        <div className="flex gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`h-1.5 w-4 rounded ${muted}`} />
          ))}
        </div>
        <span className={`h-1 w-14 rounded ${muted}`} />
      </div>
    );
  }

  if (id === "cta-card") {
    return (
      <div className="w-full rounded-lg bg-slate-100/80 p-1.5">
        <div className={`rounded-lg border p-2 space-y-1.5 ${bar}`}>
          <div className="flex items-center justify-between">
            <span className={`h-2 w-12 rounded ${accent}`} />
            <span className={`h-2.5 w-7 rounded-full ${accent}`} />
          </div>
          <div className="flex items-center justify-between border-t border-slate-200/70 pt-1">
            <span className={`h-1 w-10 rounded ${muted}`} />
            <div className="flex gap-1">
              <span className={`h-1 w-3 rounded ${muted}`} />
              <span className={`h-1 w-3 rounded ${muted}`} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // "classic-bar"
  return (
    <div className={`w-full rounded-lg border px-2.5 py-3 flex items-center justify-between ${bar}`}>
      <span className={`h-1.5 w-12 rounded ${accent}`} />
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-1.5 w-3.5 rounded ${muted}`} />
        ))}
      </div>
    </div>
  );
}

interface SelectorOption<T extends string> {
  id: T;
  name: string;
  tag: string;
  description: string;
}

function LayoutSelectorGrid<T extends string>({
  title,
  subtitle,
  value,
  options,
  renderWireframe,
  onChange
}: {
  title: string;
  subtitle: string;
  value: T;
  options: SelectorOption<T>[];
  renderWireframe: (id: T, active: boolean) => React.ReactNode;
  onChange: (val: T) => void;
}) {
  return (
    <div className="space-y-3">
      <div>
        <div className="text-xs font-semibold uppercase text-slate-700">{title}</div>
        <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {options.map((opt) => {
          const selected = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              className={`text-left rounded-xl border-2 p-3 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 flex flex-col justify-between gap-2.5 ${
                selected
                  ? "border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-200 shadow-sm"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="rounded-lg border border-slate-200/80 bg-white p-2 min-h-[64px] flex items-center">
                {renderWireframe(opt.id, selected)}
              </div>
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-slate-900 leading-tight">{opt.name}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                      selected ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {opt.tag}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500 leading-snug">{opt.description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function NavbarLayoutSelector({
  value,
  onChange
}: {
  value: NavbarLayout;
  onChange: (layout: NavbarLayout) => void;
}) {
  return (
    <LayoutSelectorGrid
      title="Navbar Structure (4 Layouts)"
      subtitle="Choose how your top navigation header is organized across the website."
      value={value}
      options={NAVBAR_LAYOUT_OPTIONS}
      renderWireframe={(id, active) => <NavbarWireframe id={id} active={active} />}
      onChange={onChange}
    />
  );
}

export function FooterLayoutSelector({
  value,
  onChange
}: {
  value: FooterLayout;
  onChange: (layout: FooterLayout) => void;
}) {
  return (
    <LayoutSelectorGrid
      title="Footer Structure (4 Layouts)"
      subtitle="Select the footer arrangement shown at the bottom of every portfolio page."
      value={value}
      options={FOOTER_LAYOUT_OPTIONS}
      renderWireframe={(id, active) => <FooterWireframe id={id} active={active} />}
      onChange={onChange}
    />
  );
}
