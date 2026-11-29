"use client";

import { ResourceManager, FieldDef } from "@/components/admin/resource-manager";
import { formatSingleDate } from "@/lib/date";

const FIELDS: FieldDef[] = [
  { name: "title", label: "Certification Title", type: "text", required: true, placeholder: "AWS Certified Solutions Architect" },
  { name: "issuer", label: "Issuing Organization", type: "text", required: true, placeholder: "Amazon Web Services" },
  { name: "issueDate", label: "Issue Date", type: "date", required: true },
  { name: "expiryDate", label: "Expiry Date (Optional)", type: "date" },
  { name: "credentialId", label: "Credential ID", type: "text", placeholder: "AWS-123456" },
  { name: "url", label: "Verification URL", type: "url", placeholder: "https://..." }
];

export default function AdminCertificationsPage() {
  return (
    <ResourceManager
      title="Certifications Manager"
      subtitle="Manage technical certifications and credential verification links."
      endpoint="/certifications"
      fields={FIELDS}
      renderTitle={(c) => c.title}
      renderSubtitle={(c) => `${c.issuer} • Issued ${formatSingleDate(c.issueDate)}`}
    />
  );
}
