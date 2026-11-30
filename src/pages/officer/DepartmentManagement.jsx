import { useEffect, useState } from "react";
import { Building2 } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { departmentsAPI, complaintsAPI } from "../../services/api";

export default function DepartmentManagement() {
  const [departments, setDepartments] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([departmentsAPI.list(), complaintsAPI.list({ limit: 200 })])
      .then(([d, c]) => { setDepartments(d.data); setComplaints(c.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const deptStats = departments.map(d => {
    const dc = complaints.filter(c => c.department_id === d.id);
    const resolved = dc.filter(c => c.status === "Resolved").length;
    const inProgress = dc.filter(c => c.status === "In Progress").length;
    const pending = dc.filter(c => c.status === "Submitted").length;
    return { ...d, total: dc.length, resolved, inProgress, pending };
  });

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h2 className="text-xl font-black" style={{ color: "#0b1f3a" }}>Department Management</h2>
        <p className="text-sm text-slate-500 mt-0.5">Overview of complaints assigned to each department</p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400 text-sm">Loading...</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {deptStats.map(d => {
            const rate = d.total > 0 ? Math.round((d.resolved / d.total) * 100) : 0;
            return (
              <div key={d.id} className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "#f0fdf4" }}>
                    <Building2 size={18} style={{ color: "#10b981" }} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate" style={{ color: "#0b1f3a" }}>{d.department_name}</p>
                    {d.contact_email && <p className="text-xs text-slate-400 truncate">{d.contact_email}</p>}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                  <div className="rounded-xl p-2" style={{ background: "#f8fafc" }}>
                    <p className="text-lg font-black" style={{ color: "#0b1f3a" }}>{d.total}</p>
                    <p className="text-[10px] text-slate-400">Total</p>
                  </div>
                  <div className="rounded-xl p-2" style={{ background: "#f0fdf4" }}>
                    <p className="text-lg font-black" style={{ color: "#15803d" }}>{d.resolved}</p>
                    <p className="text-[10px] text-slate-400">Resolved</p>
                  </div>
                  <div className="rounded-xl p-2" style={{ background: "#fffbeb" }}>
                    <p className="text-lg font-black" style={{ color: "#a16207" }}>{d.pending}</p>
                    <p className="text-[10px] text-slate-400">Pending</p>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">Resolution Rate</span>
                    <span className="font-bold" style={{ color: rate >= 70 ? "#10b981" : rate >= 40 ? "#f59e0b" : "#ef4444" }}>{rate}%</span>
                  </div>
                  <div className="w-full rounded-full h-2" style={{ background: "#f1f5f9" }}>
                    <div className="h-2 rounded-full" style={{
                      width: `${rate}%`,
                      background: rate >= 70 ? "linear-gradient(90deg,#10b981,#34d399)" : rate >= 40 ? "#f59e0b" : "#ef4444"
                    }} />
                  </div>
                </div>
              </div>
            );
          })}
          {deptStats.length === 0 && (
            <div className="col-span-3 text-center py-16 text-slate-400 text-sm">No departments found.</div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
