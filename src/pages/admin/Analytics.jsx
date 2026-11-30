import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { dashboardAPI } from "../../services/api";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend, CartesianGrid
} from "recharts";

const PRIORITY_COLORS = { Critical: "#ef4444", High: "#f97316", Medium: "#eab308", Low: "#22c55e" };

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.admin()
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <DashboardLayout>
      <div className="text-center py-20 text-slate-400 text-sm">Loading analytics...</div>
    </DashboardLayout>
  );

  if (!data) return (
    <DashboardLayout>
      <div className="text-center py-20 text-slate-400 text-sm">Failed to load analytics data.</div>
    </DashboardLayout>
  );

  const monthlyData = data.monthly_stats || [];
  const categoryData = (data.by_category || []).map(c => ({ category: c.category, count: c.count }));
  const deptData = (data.by_department || []).map(d => ({ dept: d.department.substring(0, 10), count: d.count }));

  // Derive priority distribution from category data (placeholder until ML phase)
  const totalComplaints = data.total_complaints || 0;
  const resolvedComplaints = data.resolved_complaints || 0;
  const pendingComplaints = data.pending_complaints || 0;

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h2 className="text-xl font-black" style={{ color: "#0b1f3a" }}>Analytics</h2>
        <p className="text-sm text-slate-500 mt-0.5">Platform performance and complaint analytics</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-4 mb-5">
        {[
          { label: "Total Complaints", value: totalComplaints, color: "#0b1f3a" },
          { label: "Resolved", value: resolvedComplaints, color: "#10b981" },
          { label: "Pending", value: pendingComplaints, color: "#f59e0b" },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl p-5 shadow-sm text-center" style={{ border: "1px solid #e8edf2" }}>
            <p className="text-3xl font-black" style={{ color: s.color }}>{s.value}</p>
            <p className="text-xs text-slate-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Monthly trends */}
        <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
          <h3 className="text-sm font-bold mb-1" style={{ color: "#0b1f3a" }}>Monthly Complaint Trends</h3>
          <p className="text-xs text-slate-400 mb-4">Current year</p>
          {monthlyData.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">No monthly data yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: "10px", border: "none", fontSize: 12 }} />
                <Line type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={2.5}
                  dot={{ fill: "#8b5cf6", r: 4 }} name="Complaints" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Category distribution */}
        <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
          <h3 className="text-sm font-bold mb-1" style={{ color: "#0b1f3a" }}>Complaint Category Distribution</h3>
          <p className="text-xs text-slate-400 mb-4">All time</p>
          {categoryData.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">No category data yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={categoryData} barSize={20}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="category" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: "10px", border: "none", fontSize: 12 }} />
                <defs>
                  <linearGradient id="adminBarG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" /><stop offset="100%" stopColor="#7c3aed" />
                  </linearGradient>
                </defs>
                <Bar dataKey="count" radius={[6,6,0,0]} fill="url(#adminBarG)" name="Complaints" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Department-wise */}
        <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
          <h3 className="text-sm font-bold mb-1" style={{ color: "#0b1f3a" }}>Department-wise Complaints</h3>
          <p className="text-xs text-slate-400 mb-4">Total complaints per department</p>
          {deptData.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">No department data yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={deptData} barSize={18}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="dept" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: "10px", border: "none", fontSize: 12 }} />
                <Bar dataKey="count" fill="#3b82f6" radius={[4,4,0,0]} name="Complaints" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Resolution overview */}
        <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
          <h3 className="text-sm font-bold mb-1" style={{ color: "#0b1f3a" }}>Resolution Overview</h3>
          <p className="text-xs text-slate-400 mb-4">Resolved vs Pending</p>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={[
                  { name: "Resolved", value: resolvedComplaints },
                  { name: "Pending", value: pendingComplaints },
                  { name: "Other", value: Math.max(0, totalComplaints - resolvedComplaints - pendingComplaints) },
                ]}
                dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={40}>
                <Cell fill="#10b981" />
                <Cell fill="#f59e0b" />
                <Cell fill="#e2e8f0" />
              </Pie>
              <Tooltip contentStyle={{ borderRadius: "10px", border: "none", fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </DashboardLayout>
  );
}
