"use client";

import { ResourceManager, FieldDef } from "@/components/admin/resource-manager";
import { formatDateRange } from "@/lib/date";

const FIELDS: FieldDef[] = [
  { name: "institution", label: "Institution / University", type: "text", required: true, placeholder: "MIT" },
  { name: "degree", label: "Degree", type: "text", required: true, placeholder: "Bachelor of Science" },
  { name: "field", label: "Field of Study", type: "text", required: true, placeholder: "Computer Science" },
  { name: "grade", label: "GPA / Grade", type: "text", placeholder: "3.9 / 4.0" },
  { name: "startDate", label: "Start Date", type: "date", required: true },
  { name: "endDate", label: "End Date", type: "date" },
  { name: "order", label: "Display Order", type: "number", defaultValue: 0 }
];

export default function AdminEducationPage() {
  return (
    <ResourceManager
      title="Education Manager"
      subtitle="Manage degrees, institutions, and academic credentials."
      endpoint="/education"
      fields={FIELDS}
      renderTitle={(edu) => `${edu.degree} in ${edu.field}`}
      renderSubtitle={(edu) =>
        `${edu.institution} • ${formatDateRange(edu.startDate, edu.endDate, !edu.endDate)}${edu.grade ? ` • ${edu.grade}` : ""}`
      }
    />
  );
}
