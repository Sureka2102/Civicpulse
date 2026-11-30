import { useEffect, useState } from "react";
import { ScrollText } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import SearchBar from "../../components/SearchBar";
import { auditAPI } from "../../services/api";

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    auditAPI.list({ limit: 200 })
      .then(r => setLogs(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = logs.filter(l => {
    const s = search.toLowerCase();
    return (
      l.action?.toLowerCase().includes(s) ||
      l.entity_type?.toLowerCase().includes(s) ||
      l.details?.toLowerCase().includes(s) ||
      String(l.user_id).includes(s)
    );
  });

  const actionColor = (action) => {
    if (action?.includes("Login") || action?.includes("Register")) return "#10b981";
    if (action?.includes("Status") || action?.includes("Updated")) return "#3b82f6";
    if (action?.includes("Assigned")) return "#8b5cf6";
    if (action?.includes("Deactivated") || action?.includes("Rejected")) return "#ef4444";
    if (action?.includes("Created")) return "#f59e0b";
    return "#64748b";
  };

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-black" style={{ color: "#0b1f3a" }}>Audit Logs</h2>
          <p className="text-sm text-slate-500 mt-0.5">Complete audit trail of all system actions</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full"
          style={{ background: "#f0fdf4", border: "1px solid #bbf7d0" }}>
          <ScrollText size={13} style={{ color: "#10b981" }} />
          <span className="text-xs font-bold" style={{ color: "#10b981" }}>{logs.length} entries</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 mb-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search logs..." />
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden" style={{ border: "1px solid #e8edf2" }}>
        {loading ? (
          <div className="text-center py-16 text-slate-400 text-sm">Loading audit logs...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "1px solid #f1f5f9" }}>
                  {["Timestamp", "User ID", "Action", "Entity", "Details"].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(l => {
                  const color = actionColor(l.action);
                  return (
                    <tr key={l.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-500 whitespace-nowrap">
                        {new Date(l.created_at).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5 text-xs font-semibold text-slate-700 whitespace-nowrap">
                        {l.user_id ?? "System"}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full"
                          style={{ background: color + "15", color }}>
                          {l.action}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                        {l.entity_type}{l.entity_id ? ` #${l.entity_id}` : ""}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500 max-w-xs">
                        <p className="truncate">{l.details}</p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12 text-slate-400">
                <p className="text-3xl mb-2">📋</p>
                <p className="text-sm">{logs.length === 0 ? "No audit logs yet." : "No logs match your search."}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
