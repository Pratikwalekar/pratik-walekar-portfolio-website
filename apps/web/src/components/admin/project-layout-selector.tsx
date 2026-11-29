"use client";

import React from "react";
import { PROJECT_LAYOUT_OPTIONS, ProjectLayoutStyle } from "@/lib/site-config";

function LayoutWireframe({ id, active }: { id: ProjectLayoutStyle; active: boolean }) {
  const accent = active ? "bg-indigo-600/80" : "bg-slate-400/70";
  const tile = active ? "bg-indigo-100 border-indigo-300" : "bg-slate-100 border-slate-200";
  const media = active ? "bg-indigo-200/80" : "bg-slate-200";

  if (id === "spotlight-grid") {
    return (
      <div className="space-y-1.5 w-full">
        <div className={`grid grid-cols-12 gap-1.5 rounded-lg border p-1.5 ${tile}`}>
          <div className={`col-span-7 h-7 rounded ${media}`} />
          <div className="col-span-5 flex flex-col justify-between py-0.5">
            <div className={`h-2 w-4/5 rounded ${accent}`} />
            <div className="h-1.5 w-full rounded bg-slate-300" />
            <div className={`h-2 w-2/3 rounded ${accent}`} />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`h-6 rounded-md border p-1 ${tile}`}>
              <div className={`h-2.5 w-full rounded-xs ${media}`} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (id === "bento") {
    return (
      <div className="grid grid-cols-12 gap-1.5 w-full">
        <div className={`col-span-7 h-8 rounded-lg border p-1 ${tile}`}>
          <div className={`h-3.5 w-full rounded ${media}`} />
          <div className={`mt-1 h-1.5 w-2/3 rounded ${accent}`} />
        </div>
        <div className={`col-span-5 h-8 rounded-lg border p-1 ${tile}`}>
          <div className={`h-3.5 w-full rounded ${media}`} />
          <div className="mt-1 h-1.5 w-1/2 rounded bg-slate-300" />
        </div>
        <div className={`col-span-5 h-6 rounded-lg border p-1 ${tile}`}>
          <div className={`h-2.5 w-full rounded ${media}`} />
        </div>
        <div className={`col-span-7 h-6 rounded-lg border p-1 ${tile}`}>
          <div className={`h-2.5 w-full rounded ${media}`} />
        </div>
      </div>
    );
  }

  if (id === "editorial-rows") {
    return (
      <div className="space-y-1.5 w-full">
        <div className={`grid grid-cols-12 gap-1.5 rounded-lg border p-1.5 ${tile}`}>
          <div className={`col-span-5 h-6 rounded ${media}`} />
          <div className="col-span-7 flex flex-col justify-center gap-1">
            <div className={`h-2 w-3/4 rounded ${accent}`} />
            <div className="h-1.5 w-full rounded bg-slate-300" />
          </div>
        </div>
        <div className={`grid grid-cols-12 gap-1.5 rounded-lg border p-1.5 ${tile}`}>
          <div className="col-span-7 flex flex-col justify-center gap-1">
            <div className={`h-2 w-3/4 rounded ${accent}`} />
            <div className="h-1.5 w-full rounded bg-slate-300" />
          </div>
          <div className={`col-span-5 h-6 rounded ${media}`} />
        </div>
      </div>
    );
  }

  if (id === "carousel") {
    return (
      <div className="space-y-1.5 w-full">
        <div className="flex justify-end gap-1">
          <span className={`h-2.5 w-2.5 rounded-full ${media}`} />
          <span className={`h-2.5 w-2.5 rounded-full ${accent}`} />
        </div>
        <div className="grid grid-cols-3 gap-1.5 overflow-hidden">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`h-11 rounded-lg border p-1 ${tile}`}>
              <div className={`h-5 w-full rounded ${media}`} />
              <div className={`mt-1.5 h-1.5 w-3/4 rounded ${accent}`} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-1.5 w-full">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className={`h-7 rounded-md border p-1 ${tile}`}>
          <div className={`h-3 w-full rounded-xs ${media}`} />
          <div className={`mt-1 h-1 w-2/3 rounded ${accent}`} />
        </div>
      ))}
    </div>
  );
}

export function ProjectLayoutSelector({
  value,
  onChange,
  label = "Choose Project Section Structure"
}: {
  value: ProjectLayoutStyle;
  onChange: (style: ProjectLayoutStyle) => void;
  label?: string;
}) {
  return (
    <div className="space-y-2.5">
      <div className="text-xs font-semibold uppercase text-slate-700">{label}</div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {PROJECT_LAYOUT_OPTIONS.map((opt) => {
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
              <div className="rounded-lg border border-slate-200/80 bg-white p-2 min-h-[70px] flex items-center">
                <LayoutWireframe id={opt.id} active={selected} />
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
