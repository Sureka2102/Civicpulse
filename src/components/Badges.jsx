const PRIORITY_STYLES = {
  Critical: { bg: "#fef2f2", color: "#b91c1c", border: "#fecaca", dot: "#ef4444" },
  High:     { bg: "#fff7ed", color: "#c2410c", border: "#fed7aa", dot: "#f97316" },
  Medium:   { bg: "#fefce8", color: "#a16207", border: "#fde68a", dot: "#eab308" },
  Low:      { bg: "#f0fdf4", color: "#15803d", border: "#bbf7d0", dot: "#22c55e" },
};
const STATUS_STYLES = {
  "Submitted":           { bg: "#f8fafc", color: "#64748b", border: "#e2e8f0" },
  "AI Analyzed":         { bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe" },
  "Department Assigned": { bg: "#faf5ff", color: "#7c3aed", border: "#ddd6fe" },
  "In Progress":         { bg: "#fffbeb", color: "#b45309", border: "#fde68a" },
  "Resolved":            { bg: "#f0fdf4", color: "#15803d", border: "#bbf7d0" },
  "Closed":              { bg: "#f1f5f9", color: "#94a3b8", border: "#e2e8f0" },
};
const TRUST_STYLES = {
  "Verified":           { bg: "#f0fdf4", color: "#15803d", border: "#86efac" },
  "Needs Verification": { bg: "#fffbeb", color: "#92400e", border: "#fde68a" },
  "Suspicious":         { bg: "#fef2f2", color: "#991b1b", border: "#fecaca" },
};

export function PriorityBadge({ priority }) {
  const s = PRIORITY_STYLES[priority] || { bg: "#f1f5f9", color: "#64748b", border: "#e2e8f0", dot: "#94a3b8" };
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold"
      style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>
      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: s.dot }} />
      {priority}
    </span>
  );
}

export function StatusBadge({ status }) {
  const s = STATUS_STYLES[status] || { bg: "#f1f5f9", color: "#64748b", border: "#e2e8f0" };
  return (
    <span className="px-3 py-1 rounded-full text-sm font-semibold"
      style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>
      {status}
    </span>
  );
}

export function TrustBadge({ status }) {
  const s = TRUST_STYLES[status] || { bg: "#f1f5f9", color: "#64748b", border: "#e2e8f0" };
  return (
    <span className="px-3 py-1 rounded-full text-sm font-bold"
      style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>
      {status}
    </span>
  );
}
