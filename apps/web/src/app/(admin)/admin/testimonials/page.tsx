"use client";

import { ResourceManager, FieldDef } from "@/components/admin/resource-manager";

const FIELDS: FieldDef[] = [
  { name: "authorName", label: "Author Name", type: "text", required: true, placeholder: "Sarah Jenkins" },
  { name: "designation", label: "Role / Designation", type: "text", required: true, placeholder: "VP of Engineering" },
  { name: "company", label: "Company", type: "text", required: true, placeholder: "TechCorp" },
  { name: "order", label: "Display Order", type: "number", defaultValue: 0 },
  { name: "featured", label: "Feature on Home Page", type: "checkbox", defaultValue: true },
  { name: "content", label: "Testimonial Quote", type: "textarea", required: true, placeholder: "Working together was..." }
];

export default function AdminTestimonialsPage() {
  return (
    <ResourceManager
      title="Testimonials Manager"
      subtitle="Curate client and colleague endorsements shown on your landing page."
      endpoint="/testimonials"
      fields={FIELDS}
      renderTitle={(t) => `${t.authorName} — ${t.designation}, ${t.company}`}
      renderSubtitle={(t) => `“${t.content}”`}
      renderBadges={(t) =>
        t.featured ? (
          <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
            Featured
          </span>
        ) : null
      }
    />
  );
}
