import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { StatusBadge, TrustBadge } from "../../components/Badges";
import { complaintsAPI } from "../../services/api";

const scpiColor = (s) => s >= 80 ? "#ef4444" : s >= 60 ? "#f97316" : s >= 40 ? "#eab308" : "#22c55e";
const scpiBg = (s) => s >= 80 ? "#fef2f2" : s >= 60 ? "#fff7ed" : s >= 40 ? "#fefce8" : "#f0fdf4";
const scpiPriority = (s) => s >= 80 ? "Critical" : s >= 60 ? "High" : s >= 40 ? "Medium" : "Low";

export default function PriorityQueue() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    complaintsAPI.list({ limit: 200 })
      .then(r => {
        const sorted = [...r.data].sort((a, b) => b.scpi_score - a.scpi_score);
        setComplaints(sorted);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h2 className="text-xl font-black" style={{ color: "#0b1f3a" }}>Priority Queue</h2>
        <p className="text-sm text-slate-500 mt-0.5">Complaints ordered by SCPI score — highest priority first</p>
        <p className="text-xs mt-1 text-slate-400">Provisional rule-based SCPI scores — not from a trained ML model</p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400 text-sm">Loading...</div>
      ) : (
        <div className="space-y-3">
          {complaints.map((c, idx) => (
            <div key={c.id} onClick={() => navigate(`/officer/complaint/${c.id}`)}
              className="bg-white rounded-2xl p-5 shadow-sm cursor-pointer hover:shadow-md transition-all flex items-center gap-5"
              style={{ border: "1px solid #e8edf2" }}>
              <span className="text-2xl font-black w-8 text-center flex-shrink-0" style={{ color: "#e2e8f0" }}>
                {idx + 1}
              </span>
              <div className="w-16 h-16 rounded-2xl flex flex-col items-center justify-center flex-shrink-0"
                style={{ background: scpiBg(c.scpi_score), border: `2px solid ${scpiColor(c.scpi_score)}20` }}>
                <span className="text-xl font-black leading-none" style={{ color: scpiColor(c.scpi_score) }}>{Math.round(c.scpi_score)}</span>
                <span className="text-[9px] font-bold mt-0.5" style={{ color: scpiColor(c.scpi_score) }}>SCPI</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs font-bold" style={{ color: "#10b981" }}>#{c.id}</span>
                  <span className="text-xs font-bold" style={{ color: scpiColor(c.scpi_score) }}>{scpiPriority(c.scpi_score)}</span>
                  <TrustBadge status={c.trust_status} />
                </div>
                <p className="text-sm font-bold truncate" style={{ color: "#0b1f3a" }}>{c.complaint_title}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {c.category} · {c.department_name || "Unassigned"} · {new Date(c.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2 flex-shrink-0">
                <StatusBadge status={c.status} />
                <span className="text-xs text-slate-400">{c.citizen_name || "—"}</span>
              </div>
            </div>
          ))}
          {complaints.length === 0 && (
            <div className="text-center py-16 bg-white rounded-2xl" style={{ border: "1px solid #e8edf2" }}>
              <p className="text-3xl mb-2">📋</p>
              <p className="text-sm text-slate-500">No complaints in queue.</p>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
