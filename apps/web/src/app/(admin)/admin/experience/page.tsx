"use client";

import { ResourceManager, FieldDef } from "@/components/admin/resource-manager";
import { formatDateRange } from "@/lib/date";

const FIELDS: FieldDef[] = [
  { name: "role", label: "Role / Title", type: "text", required: true, placeholder: "Senior Software Engineer" },
  { name: "company", label: "Company", type: "text", required: true, placeholder: "Acme Cloud Inc." },
  { name: "location", label: "Location", type: "text", placeholder: "Remote / New York, NY" },
  { name: "startDate", label: "Start Date", type: "date", required: true },
  { name: "endDate", label: "End Date (leave blank if current)", type: "date" },
  { name: "order", label: "Display Order", type: "number", defaultValue: 0 },
  { name: "current", label: "I currently work here", type: "checkbox", defaultValue: false },
  {
    name: "highlights",
    label: "Key Highlights (one per line)",
    type: "tags",
    placeholder: "Architected distributed API gateway serving 50M requests/day\nReduced P95 latency by 40%"
  }
];

export default function AdminExperiencePage() {
  return (
    <ResourceManager
      title="Experience Manager"
      subtitle="Manage your professional timeline, roles, and engineering achievements."
      endpoint="/experience"
      fields={FIELDS}
      renderTitle={(exp) => `${exp.role} @ ${exp.company}`}
      renderSubtitle={(exp) =>
        `${formatDateRange(exp.startDate, exp.endDate, exp.current)}${exp.location ? ` • ${exp.location}` : ""}`
      }
      renderBadges={(exp) =>
        exp.current ? (
          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
            Current
          </span>
        ) : null
      }
    />
  );
}
