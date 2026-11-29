"use client";

import { ResourceManager, FieldDef } from "@/components/admin/resource-manager";

const FIELDS: FieldDef[] = [
  { name: "name", label: "Skill Name", type: "text", required: true, placeholder: "TypeScript" },
  {
    name: "category",
    label: "Category",
    type: "select",
    required: true,
    defaultValue: "FRONTEND",
    options: [
      { label: "Frontend", value: "FRONTEND" },
      { label: "Backend", value: "BACKEND" },
      { label: "Database", value: "DATABASE" },
      { label: "DevOps", value: "DEVOPS" },
      { label: "Tools", value: "TOOLS" }
    ]
  },
  { name: "proficiency", label: "Proficiency (0-100)", type: "number", required: true, defaultValue: 85 },
  { name: "order", label: "Display Order", type: "number", defaultValue: 0 }
];

export default function AdminSkillsPage() {
  return (
    <ResourceManager
      title="Skills Manager"
      subtitle="Add, edit, or organize technical skills displayed on your About and Resume pages."
      endpoint="/skills"
      fields={FIELDS}
      renderTitle={(s) => s.name}
      renderSubtitle={(s) => `Proficiency: ${s.proficiency}%`}
      renderBadges={(s) => (
        <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
          {s.category}
        </span>
      )}
    />
  );
}
