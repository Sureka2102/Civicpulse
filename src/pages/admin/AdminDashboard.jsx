import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardList, CheckCircle, Clock, AlertTriangle, TrendingUp, Users, Map, BarChart3 } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import StatCard from "../../components/StatCard";
import { StatusBadge, TrustBadge } from "../../components/Badges";
import { dashboardAPI } from "../../services/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.admin()
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = data || {
    total_users: 0, total_citizens: 0, total_officers: 0, total_fieldworkers: 0,
    total_complaints: 0, pending_complaints: 0, resolved_complaints: 0,
    by_department: [], by_category: [], monthly_stats: [],
  };

  const chartCategory = stats.by_category.map(r => ({ category: r.category, count: r.count }));
  const chartMonthly = stats.monthly_stats.map(r => ({ month: r.month, complaints: r.count }));

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-black" style={{ color: "#0b1f3a" }}>Administrator Dashboard</h2>
          <p className="text-sm text-slate-500 mt-0.5">Full system overview — CivicPulse AI</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full"
          style={{ background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.25)" }}>
          <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#8b5cf6" }} />
          <span className="text-xs font-bold" style={{ color: "#8b5cf6" }}>ADMIN MODE</span>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-5">
        <StatCard label="Total Complaints" value={loading ? "…" : stats.total_complaints} icon={ClipboardList} color="#0b1f3a" bg="#f8fafc" border="#e2e8f0" />
        <StatCard label="Resolved" value={loading ? "…" : stats.resolved_complaints} icon={CheckCircle} color="#15803d" bg="#f0fdf4" border="#bbf7d0" />
        <StatCard label="Pending" value={loading ? "…" : stats.pending_complaints} icon={Clock} color="#a16207" bg="#fffbeb" border="#fde68a" />
        <StatCard label="Total Users" value={loading ? "…" : stats.total_users} icon={Users} color="#7c3aed" bg="#faf5ff" border="#ddd6fe" />
        <StatCard label="Officers" value={loading ? "…" : stats.total_officers} icon={TrendingUp} color="#1d4ed8" bg="#eff6ff" border="#bfdbfe" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        {[
          { label: "All Complaints", icon: ClipboardList, to: "/admin/complaints", color: "#0b1f3a" },
          { label: "GIS Map", icon: Map, to: "/admin/map", color: "#10b981" },
          { label: "Analytics", icon: BarChart3, to: "/admin/analytics", color: "#3b82f6" },
          { label: "Users & Roles", icon: Users, to: "/admin/users", color: "#8b5cf6" },
        ].map(({ label, icon: Icon, to, color }) => (
          <button key={label} onClick={() => navigate(to)}
            className="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-3 hover:shadow-md transition-all text-left"
            style={{ border: "1px solid #e8edf2" }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: color + "15" }}>
              <Icon size={18} style={{ color }} />
            </div>
            <span className="font-bold text-sm" style={{ color: "#0b1f3a" }}>{label}</span>
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-5 mb-5">
        <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
          <h3 className="text-sm font-bold mb-4" style={{ color: "#0b1f3a" }}>Monthly Trends</h3>
          {chartMonthly.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={chartMonthly}>
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: "10px", border: "none", fontSize: 12 }} />
                <Line type="monotone" dataKey="complaints" stroke="#8b5cf6" strokeWidth={2.5} dot={{ fill: "#8b5cf6", r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-44 flex items-center justify-center text-slate-400 text-sm">No data yet</div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
          <h3 className="text-sm font-bold mb-4" style={{ color: "#0b1f3a" }}>Category Breakdown</h3>
          {chartCategory.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartCategory} barSize={18}>
                <XAxis dataKey="category" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: "10px", border: "none", fontSize: 12 }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-44 flex items-center justify-center text-slate-400 text-sm">No data yet</div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
        <h3 className="text-sm font-bold mb-4" style={{ color: "#0b1f3a" }}>Department Summary</h3>
        {stats.by_department.length === 0 ? (
          <p className="text-sm text-slate-400">No department data yet.</p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {stats.by_department.map(d => (
              <div key={d.department} className="rounded-xl p-3" style={{ background: "#f8fafc", border: "1px solid #e8edf2" }}>
                <p className="text-xs text-slate-500 truncate">{d.department}</p>
                <p className="text-xl font-black mt-1" style={{ color: "#0b1f3a" }}>{d.count}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
