"use client";

import React, { useEffect } from "react";
import { RotateCcw, Type } from "lucide-react";
import { FONT_OPTIONS, FontStyle } from "@/lib/site-config";
import { loadAllPreviewFonts } from "@/lib/font-loader";

export function FontSelector({
  value,
  onChange
}: {
  value: FontStyle;
  onChange: (font: FontStyle) => void;
}) {
  useEffect(() => {
    loadAllPreviewFonts();
  }, []);

  const currentVal: FontStyle = value === "sans" || !value ? "system" : value;
  const isCustomSelected = currentVal !== "system";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-700">
            <Type className="h-3.5 w-3.5 text-indigo-600" />
            <span>Portfolio Typography / Font Family</span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Select a typeface for your portfolio, or keep <strong>PC System Default</strong> to automatically use each visitor&apos;s native computer font.
          </p>
        </div>

        {isCustomSelected && (
          <button
            type="button"
            onClick={() => onChange("system")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset to PC Default</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {FONT_OPTIONS.map((opt) => {
          const selected = currentVal === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              className={`text-left rounded-xl border-2 p-3.5 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 flex flex-col justify-between gap-2.5 ${
                selected
                  ? "border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-200 shadow-sm"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div
                style={{ fontFamily: opt.cssFamily }}
                className="rounded-lg border border-slate-200/80 bg-slate-50/80 px-3 py-2.5"
              >
                <div className="text-lg font-bold text-slate-900 leading-none">Aa Bb</div>
                <div className="mt-1 text-[11px] text-slate-600 truncate">
                  Portfolio Showcase 123
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-xs font-bold text-slate-900">{opt.name}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold shrink-0 ${
                      selected ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {opt.category}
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
