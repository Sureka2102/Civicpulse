import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Briefcase, CheckSquare, Clock, AlertTriangle } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import StatCard from "../../components/StatCard";
import { useAuth } from "../../context/AuthContext";
import { dashboardAPI } from "../../services/api";

const statusColor = (s) => s === "Completed" ? { bg: "#f0fdf4", color: "#15803d" } : s === "In Progress" ? { bg: "#fff7ed", color: "#c2410c" } : { bg: "#f8fafc", color: "#64748b" };

export default function WorkerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.worker()
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = data || { total_tasks: 0, pending: 0, in_progress: 0, completed: 0, tasks: [] };

  return (
    <DashboardLayout>
      <div className="rounded-2xl p-6 mb-6 text-white relative overflow-hidden"
        style={{ background: "linear-gradient(135deg,#0b1f3a 0%,#1e3a5f 100%)" }}>
        <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full opacity-10" style={{ background: "radial-gradient(circle,#3b82f6,transparent)" }} />
        <div className="relative z-10">
          <p className="text-sm mb-1" style={{ color: "rgba(255,255,255,0.5)" }}>Welcome back,</p>
          <h2 className="text-2xl font-black">{user?.full_name || user?.name}</h2>
          <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.5)" }}>Field Worker · Manage your assigned tasks</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Tasks" value={loading ? "…" : stats.total_tasks} icon={Briefcase} color="#0b1f3a" bg="#f8fafc" border="#e2e8f0" />
        <StatCard label="Pending" value={loading ? "…" : stats.pending} icon={Clock} color="#a16207" bg="#fffbeb" border="#fde68a" />
        <StatCard label="In Progress" value={loading ? "…" : stats.in_progress} icon={AlertTriangle} color="#c2410c" bg="#fff7ed" border="#fed7aa" />
        <StatCard label="Completed" value={loading ? "…" : stats.completed} icon={CheckSquare} color="#15803d" bg="#f0fdf4" border="#bbf7d0" />
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden" style={{ border: "1px solid #e8edf2" }}>
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "#f1f5f9" }}>
          <h3 className="text-sm font-bold" style={{ color: "#0b1f3a" }}>Assigned Tasks</h3>
          <button onClick={() => navigate("/worker/tasks")} className="text-xs font-bold" style={{ color: "#3b82f6" }}>View All →</button>
        </div>
        {loading ? (
          <div className="py-12 text-center text-slate-400 text-sm">Loading tasks...</div>
        ) : !stats.tasks?.length ? (
          <div className="py-12 text-center text-slate-400 text-sm">No tasks assigned yet.</div>
        ) : (
          <div className="divide-y" style={{ borderColor: "#f8fafc" }}>
            {stats.tasks.slice(0, 5).map(t => {
              const sc = statusColor(t.assignment_status);
              return (
                <div key={t.id} onClick={() => navigate("/worker/tasks")}
                  className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-slate-50 transition-colors">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: "rgba(59,130,246,0.1)" }}>
                    <Briefcase size={16} style={{ color: "#3b82f6" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: "#0b1f3a" }}>Complaint #{t.complaint_id}</p>
                    <p className="text-xs text-slate-400 mt-0.5">Assigned {new Date(t.assigned_at).toLocaleDateString()}</p>
                  </div>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: sc.bg, color: sc.color }}>
                    {t.assignment_status}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
