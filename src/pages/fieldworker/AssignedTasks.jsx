import { useEffect, useState } from "react";
import { Calendar, MapPin, CheckCircle, Tag, AlertTriangle } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { dashboardAPI, assignmentsAPI } from "../../services/api";

const statusColor = (s) => s === "Completed" ? "#15803d" : s === "In Progress" ? "#c2410c" : s === "Accepted" ? "#2563eb" : "#a16207";
const statusBg = (s) => s === "Completed" ? "#f0fdf4" : s === "In Progress" ? "#fff7ed" : s === "Accepted" ? "#eff6ff" : "#fffbeb";
const scpiColor = (s) => s >= 80 ? "#ef4444" : s >= 60 ? "#f97316" : s >= 40 ? "#eab308" : "#22c55e";
const scpiLabel = (s) => s >= 80 ? "Critical" : s >= 60 ? "High" : s >= 40 ? "Medium" : "Low";

export default function AssignedTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [updating, setUpdating] = useState(null);

  const fetchTasks = () => {
    dashboardAPI.worker()
      .then(r => setTasks(r.data.tasks || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const updateStatus = async (id, newStatus) => {
    setUpdating(id);
    try {
      await assignmentsAPI.updateStatus(id, newStatus);
      setTasks(ts => ts.map(t => t.id === id ? { ...t, assignment_status: newStatus } : t));
    } catch {
      alert("Failed to update task status.");
    } finally {
      setUpdating(null);
    }
  };

  const filtered = filter === "All" ? tasks : tasks.filter(t => t.assignment_status === filter);

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-black" style={{ color: "#0b1f3a" }}>Assigned Tasks</h2>
          <p className="text-sm text-slate-500 mt-0.5">{tasks.length} task{tasks.length !== 1 ? "s" : ""} assigned to you</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {["All", "Pending", "Accepted", "In Progress", "Completed"].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all"
              style={filter === s
                ? { background: "#0b1f3a", color: "#fff", borderColor: "#0b1f3a" }
                : { background: "#f8fafc", color: "#64748b", borderColor: "#e2e8f0" }}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400 text-sm">Loading tasks...</div>
      ) : (
        <div className="space-y-4">
          {filtered.map(t => (
            <div key={t.id} className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
              {/* Header */}
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-base truncate" style={{ color: "#0b1f3a" }}>
                    {t.complaint_title || "Complaint #" + t.complaint_id}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 font-mono">Complaint ID: {t.complaint_id}</p>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0"
                  style={{ background: statusBg(t.assignment_status), color: statusColor(t.assignment_status) }}>
                  {t.assignment_status}
                </span>
              </div>

              {/* Description */}
              {t.description && (
                <p className="text-sm text-slate-600 leading-relaxed mb-3 line-clamp-2">{t.description}</p>
              )}

              {/* Meta info */}
              <div className="flex flex-wrap gap-4 text-xs text-slate-500 mb-4">
                {t.category && (
                  <span className="flex items-center gap-1.5">
                    <Tag size={12} style={{ color: "#8b5cf6" }} />
                    {t.category}
                  </span>
                )}
                {t.location_address && (
                  <span className="flex items-center gap-1.5">
                    <MapPin size={12} style={{ color: "#10b981" }} />
                    {t.location_address}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Calendar size={12} style={{ color: "#3b82f6" }} />
                  Assigned: {new Date(t.assigned_at).toLocaleDateString()}
                </span>
                {t.scpi_score !== undefined && (
                  <span className="flex items-center gap-1.5 font-bold" style={{ color: scpiColor(t.scpi_score) }}>
                    <AlertTriangle size={12} />
                    SCPI {Math.round(t.scpi_score)} — {scpiLabel(t.scpi_score)}
                  </span>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex gap-2">
                {t.assignment_status === "Pending" && (
                  <button onClick={() => updateStatus(t.id, "Accepted")} disabled={updating === t.id}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-60"
                    style={{ background: "linear-gradient(135deg,#3b82f6,#2563eb)" }}>
                    {updating === t.id ? "..." : "✓ Accept Task"}
                  </button>
                )}
                {t.assignment_status === "Accepted" && (
                  <button onClick={() => updateStatus(t.id, "In Progress")} disabled={updating === t.id}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-60"
                    style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}>
                    {updating === t.id ? "..." : "▶ Start Work"}
                  </button>
                )}
                {t.assignment_status === "In Progress" && (
                  <button onClick={() => updateStatus(t.id, "Completed")} disabled={updating === t.id}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-60"
                    style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>
                    <CheckCircle size={13} /> {updating === t.id ? "..." : "Mark Complete"}
                  </button>
                )}
                {t.assignment_status === "Completed" && (
                  <span className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
                    style={{ background: "#f0fdf4", color: "#15803d" }}>
                    <CheckCircle size={13} /> Completed
                  </span>
                )}
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="text-center py-16 bg-white rounded-2xl" style={{ border: "1px solid #e8edf2" }}>
              <p className="text-3xl mb-2">📋</p>
              <p className="text-sm text-slate-500">
                {tasks.length === 0 ? "No tasks assigned yet." : `No tasks with status "${filter}"`}
              </p>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
