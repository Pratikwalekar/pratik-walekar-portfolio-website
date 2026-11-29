"use client";

import { ResourceManager, FieldDef } from "@/components/admin/resource-manager";
import { formatSingleDate } from "@/lib/date";

const FIELDS: FieldDef[] = [
  { name: "title", label: "Achievement Title", type: "text", required: true, placeholder: "1st Place Global Hackathon" },
  { name: "date", label: "Date", type: "date", required: true },
  { name: "proofUrl", label: "Verification / Article URL", type: "url", placeholder: "https://..." },
  { name: "description", label: "Description", type: "textarea", required: true, placeholder: "Describe the impact or recognition..." }
];

export default function AdminAchievementsPage() {
  return (
    <ResourceManager
      title="Achievements Manager"
      subtitle="Highlight awards, publications, hackathon wins, and milestones."
      endpoint="/achievements"
      fields={FIELDS}
      renderTitle={(a) => a.title}
      renderSubtitle={(a) => `${formatSingleDate(a.date)} — ${a.description}`}
    />
  );
}
