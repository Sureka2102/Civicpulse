import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Clock, CheckCircle, AlertTriangle, PlusCircle, Bell } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import StatCard from "../../components/StatCard";
import { PriorityBadge, StatusBadge } from "../../components/Badges";
import { useAuth } from "../../context/AuthContext";
import { dashboardAPI, notificationsAPI } from "../../services/api";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const CATEGORY_COLORS = ["#10b981","#3b82f6","#f59e0b","#ef4444","#8b5cf6","#06b6d4","#64748b"];

const scpiColor = (s) => s >= 80 ? "#ef4444" : s >= 60 ? "#f97316" : "#eab308";

export default function CitizenDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([dashboardAPI.citizen(), notificationsAPI.list()])
      .then(([dash, notifs]) => {
        setData(dash.data);
        setUnread(notifs.data.filter(n => !n.is_read).length);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = data
    ? { total: data.total, pending: data.submitted, inProgress: data.in_progress, resolved: data.resolved }
    : { total: 0, pending: 0, inProgress: 0, resolved: 0 };

  const categoryData = data?.recent
    ? [...new Set(data.recent.map(c => c.category))].map((cat, i) => ({
        name: cat,
        value: data.recent.filter(c => c.category === cat).length,
        color: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
      }))
    : [];

  return (
    <DashboardLayout>
      <div className="rounded-2xl p-8 mb-8 text-white shadow-xl relative overflow-hidden"
        style={{ background: "linear-gradient(135deg,#0b1f3a 0%,#0d3320 100%)" }}>
        <div className="absolute -right-8 -top-8 w-48 h-48 rounded-full opacity-10" style={{ background: "radial-gradient(circle,#10b981,transparent)" }} />
        <div className="flex items-center justify-between relative z-10">
          <div>
            <p className="text-base mb-1" style={{ color: "rgba(255,255,255,0.55)" }}>Welcome back,</p>
            <h2 className="text-3xl font-black">{user?.full_name || user?.name}</h2>
            <p className="text-base mt-1" style={{ color: "rgba(255,255,255,0.55)" }}>Track your civic complaints in real-time</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => navigate("/citizen/notifications")}
              className="relative p-3 rounded-xl" style={{ background: "rgba(255,255,255,0.1)" }}>
              <Bell size={22} className="text-white" />
              {unread > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-xs font-black flex items-center justify-center text-white" style={{ background: "#ef4444" }}>{unread}</span>}
            </button>
            <button onClick={() => navigate("/citizen/submit")}
              className="flex items-center gap-2 font-bold px-6 py-3 rounded-xl text-base"
              style={{ background: "linear-gradient(135deg,#10b981,#059669)", color: "#fff", boxShadow: "0 4px 14px rgba(16,185,129,0.4)" }}>
              <PlusCircle size={18} /> Submit Complaint
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard label="Total Complaints" value={loading ? "…" : stats.total} icon={FileText} color="#0b1f3a" bg="#f8fafc" border="#e2e8f0" />
        <StatCard label="Pending" value={loading ? "…" : stats.pending} icon={Clock} color="#a16207" bg="#fffbeb" border="#fde68a" />
        <StatCard label="In Progress" value={loading ? "…" : stats.inProgress} icon={AlertTriangle} color="#c2410c" bg="#fff7ed" border="#fed7aa" />
        <StatCard label="Resolved" value={loading ? "…" : stats.resolved} icon={CheckCircle} color="#15803d" bg="#f0fdf4" border="#bbf7d0" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm overflow-hidden" style={{ border: "1px solid #e8edf2" }}>
          <div className="flex items-center justify-between px-6 py-5 border-b" style={{ borderColor: "#f1f5f9" }}>
            <h3 className="text-base font-bold" style={{ color: "#0b1f3a" }}>Recent Complaints</h3>
            <button onClick={() => navigate("/citizen/complaints")} className="text-sm font-bold" style={{ color: "#10b981" }}>View All →</button>
          </div>
          {loading ? (
            <div className="py-12 text-center text-slate-400 text-sm">Loading...</div>
          ) : !data?.recent?.length ? (
            <div className="py-12 text-center text-slate-400 text-sm">No complaints yet. <button onClick={() => navigate("/citizen/submit")} className="font-bold" style={{ color: "#10b981" }}>Submit one →</button></div>
          ) : (
            <div className="divide-y" style={{ borderColor: "#f8fafc" }}>
              {data.recent.map(c => (
                <div key={c.id} onClick={() => navigate(`/citizen/complaint/${c.id}`)}
                  className="flex items-center gap-4 px-6 py-4 cursor-pointer hover:bg-slate-50 transition-colors">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-black text-white"
                    style={{ background: scpiColor(c.scpi_score) }}>
                    {Math.round(c.scpi_score)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-semibold truncate" style={{ color: "#0b1f3a" }}>{c.complaint_title}</p>
                    <p className="text-sm text-slate-400 mt-0.5">#{c.id} · {c.category} · {new Date(c.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <StatusBadge status={c.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          {categoryData.length > 0 && (
            <div className="bg-white rounded-2xl p-6 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
              <h3 className="text-base font-bold mb-4" style={{ color: "#0b1f3a" }}>By Category</h3>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={65} innerRadius={32}>
                    {categoryData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: "10px", border: "none", fontSize: 13 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-2 mt-3">
                {categoryData.map(d => (
                  <span key={d.name} className="flex items-center gap-1.5 text-sm text-slate-500">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />{d.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
