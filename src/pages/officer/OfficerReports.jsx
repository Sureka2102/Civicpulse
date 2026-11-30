import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { dashboardAPI } from "../../services/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend, CartesianGrid } from "recharts";

export default function OfficerReports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.officer()
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <DashboardLayout>
      <div className="text-center py-20 text-slate-400 text-sm">Loading reports...</div>
    </DashboardLayout>
  );

  const statusData = data ? [
    { name: "New", value: data.new || 0, color: "#3b82f6" },
    { name: "Under Review", value: data.under_review || 0, color: "#f59e0b" },
    { name: "Assigned", value: data.assigned || 0, color: "#8b5cf6" },
    { name: "In Progress", value: data.in_progress || 0, color: "#f97316" },
    { name: "Resolved", value: data.resolved || 0, color: "#10b981" },
  ] : [];

  const recentData = (data?.recent || []).map(c => ({
    title: c.complaint_title?.substring(0, 12) + "…",
    scpi: Math.round(c.scpi_score || 0),
  }));

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h2 className="text-xl font-black" style={{ color: "#0b1f3a" }}>Reports</h2>
        <p className="text-sm text-slate-500 mt-0.5">Department complaint analytics and performance metrics</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Status distribution */}
        <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
          <h3 className="text-sm font-bold mb-1" style={{ color: "#0b1f3a" }}>Complaint Status Distribution</h3>
          <p className="text-xs text-slate-400 mb-4">Your department</p>
          {statusData.every(s => s.value === 0) ? (
            <div className="text-center py-12 text-slate-400 text-xs">No complaints in your department yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} innerRadius={35}>
                  {statusData.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: "10px", border: "none", fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Summary stats */}
        <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
          <h3 className="text-sm font-bold mb-4" style={{ color: "#0b1f3a" }}>Department Summary</h3>
          <div className="space-y-3">
            {statusData.map(s => (
              <div key={s.name} className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: s.color }} />
                <span className="text-sm text-slate-600 flex-1">{s.name}</span>
                <span className="font-black text-sm" style={{ color: s.color }}>{s.value}</span>
                <div className="w-24 rounded-full h-2" style={{ background: "#f1f5f9" }}>
                  <div className="h-2 rounded-full" style={{
                    width: `${data?.total ? (s.value / data.total) * 100 : 0}%`,
                    background: s.color
                  }} />
                </div>
              </div>
            ))}
            <div className="pt-2 border-t" style={{ borderColor: "#f1f5f9" }}>
              <div className="flex justify-between text-sm">
                <span className="font-semibold text-slate-600">Total</span>
                <span className="font-black" style={{ color: "#0b1f3a" }}>{data?.total || 0}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent complaints SCPI */}
        <div className="bg-white rounded-2xl p-5 shadow-sm lg:col-span-2" style={{ border: "1px solid #e8edf2" }}>
          <h3 className="text-sm font-bold mb-1" style={{ color: "#0b1f3a" }}>Recent Complaints — SCPI Scores</h3>
          <p className="text-xs text-slate-400 mb-4">Top 5 by priority (provisional rule-based scores)</p>
          {recentData.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">No recent complaints.</div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={recentData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="title" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: "10px", border: "none", fontSize: 12 }} />
                <Bar dataKey="scpi" radius={[6,6,0,0]} fill="#10b981" name="SCPI Score" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
