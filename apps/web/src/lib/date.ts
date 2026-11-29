export function formatDateRange(
  startDate?: string | null,
  endDate?: string | null,
  isCurrent?: boolean
): string {
  const fmt = (val?: string | null) => {
    if (!val) return "";
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return val;
    return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  };

  const start = fmt(startDate);
  const end = isCurrent || !endDate ? "Present" : fmt(endDate);
  if (!start && !end) return "";
  return `${start} — ${end}`;
}

export function formatSingleDate(val?: string | null): string {
  if (!val) return "";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return val;
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}
