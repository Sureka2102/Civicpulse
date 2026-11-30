import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardList, AlertTriangle, Clock, CheckCircle, TrendingUp } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import StatCard from "../../components/StatCard";
import { StatusBadge, TrustBadge } from "../../components/Badges";
import { dashboardAPI } from "../../services/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const scpiColor = (s) => s >= 80 ? "#ef4444" : s >= 60 ? "#f97316" : "#eab308";

export default function OfficerDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.officer()
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = data || { total: 0, new: 0, under_review: 0, assigned: 0, in_progress: 0, resolved: 0, recent: [] };
  const resolutionRate = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-black" style={{ color: "#0b1f3a" }}>Municipal Dashboard</h2>
          <p className="text-base text-slate-500 mt-1">Civic complaint intelligence overview</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <StatCard label="Total Complaints" value={loading ? "…" : stats.total} icon={ClipboardList} color="#0b1f3a" bg="#f8fafc" border="#e2e8f0" />
        <StatCard label="New" value={loading ? "…" : stats.new} icon={AlertTriangle} color="#b91c1c" bg="#fef2f2" border="#fecaca" />
        <StatCard label="Under Review" value={loading ? "…" : stats.under_review} icon={Clock} color="#a16207" bg="#fffbeb" border="#fde68a" />
        <StatCard label="Resolved" value={loading ? "…" : stats.resolved} icon={CheckCircle} color="#15803d" bg="#f0fdf4" border="#bbf7d0" />
      </div>

      <div className="rounded-2xl p-6 mb-6 text-white" style={{ background: "linear-gradient(135deg,#0b1f3a 0%,#0d3320 100%)" }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-base" style={{ color: "rgba(255,255,255,0.55)" }}>Overall Resolution Rate</p>
            <p className="text-5xl font-black mt-1">{resolutionRate}%</p>
          </div>
          <div className="text-right text-base space-y-1" style={{ color: "rgba(255,255,255,0.55)" }}>
            <p><span className="font-bold text-white text-lg">{stats.resolved}</span> resolved</p>
            <p><span className="font-bold text-white text-lg">{stats.total - stats.resolved}</span> pending</p>
          </div>
        </div>
        <div className="w-full rounded-full h-3" style={{ background: "rgba(255,255,255,0.1)" }}>
          <div className="h-3 rounded-full" style={{ width: `${resolutionRate}%`, background: "linear-gradient(90deg,#10b981,#34d399)" }} />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden" style={{ border: "1px solid #e8edf2" }}>
        <div className="flex items-center justify-between px-6 py-5 border-b" style={{ borderColor: "#f1f5f9" }}>
          <h3 className="text-base font-bold flex items-center gap-2" style={{ color: "#0b1f3a" }}>
            <TrendingUp size={17} style={{ color: "#10b981" }} /> Priority Queue
          </h3>
          <button onClick={() => navigate("/officer/complaints")} className="text-sm font-bold" style={{ color: "#10b981" }}>View All →</button>
        </div>
        {loading ? (
          <div className="py-12 text-center text-slate-400 text-sm">Loading...</div>
        ) : !stats.recent?.length ? (
          <div className="py-12 text-center text-slate-400 text-sm">No complaints in your department yet.</div>
        ) : (
          <div className="divide-y" style={{ borderColor: "#f8fafc" }}>
            {[...stats.recent].sort((a, b) => b.scpi_score - a.scpi_score).map((c, idx) => (
              <div key={c.id} onClick={() => navigate(`/officer/complaint/${c.id}`)}
                className="flex items-center gap-5 px-6 py-5 cursor-pointer hover:bg-slate-50 transition-colors">
                <span className="text-base font-black w-6 text-center text-slate-300">#{idx + 1}</span>
                <div className="w-14 h-14 rounded-xl flex flex-col items-center justify-center text-white flex-shrink-0"
                  style={{ background: scpiColor(c.scpi_score) }}>
                  <span className="text-base font-black leading-none">{Math.round(c.scpi_score)}</span>
                  <span className="text-xs opacity-75 font-bold">SCPI</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-base font-medium truncate text-slate-800">{c.complaint_title}</p>
                  <p className="text-sm mt-0.5 text-slate-400">{c.category} · {c.department_name || "Unassigned"}</p>
                </div>
                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  <StatusBadge status={c.status} />
                  <TrustBadge status={c.trust_status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
