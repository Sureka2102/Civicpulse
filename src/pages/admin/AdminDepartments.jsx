import { useState, useEffect } from "react";
import { Building2, Plus, CheckCircle, AlertCircle } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { departmentsAPI } from "../../services/api";

export default function AdminDepartments() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ department_name: "", description: "", contact_email: "" });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text: "", ok: true });

  useEffect(() => {
    departmentsAPI.list()
      .then(r => setDepartments(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.department_name.trim()) return;
    setSaving(true);
    setMsg({ text: "", ok: true });
    try {
      const r = await departmentsAPI.create(form);
      setDepartments(d => [...d, r.data]);
      setForm({ department_name: "", description: "", contact_email: "" });
      setShowForm(false);
      setMsg({ text: "Department created successfully.", ok: true });
      setTimeout(() => setMsg({ text: "", ok: true }), 3000);
    } catch (err) {
      setMsg({ text: err.response?.data?.detail || "Failed to create department.", ok: false });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-black" style={{ color: "#0b1f3a" }}>Departments</h2>
          <p className="text-sm text-slate-500 mt-0.5">Municipal department management</p>
        </div>
        <button onClick={() => setShowForm(f => !f)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white"
          style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>
          <Plus size={15} /> Add Department
        </button>
      </div>

      {msg.text && (
        <div className="flex items-center gap-2 text-sm px-4 py-3 rounded-xl mb-4"
          style={{
            background: msg.ok ? "rgba(16,185,129,0.08)" : "rgba(239,68,68,0.08)",
            border: `1px solid ${msg.ok ? "rgba(16,185,129,0.25)" : "rgba(239,68,68,0.2)"}`,
            color: msg.ok ? "#10b981" : "#ef4444"
          }}>
          {msg.ok ? <CheckCircle size={14} /> : <AlertCircle size={14} />} {msg.text}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-2xl p-5 mb-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
          <h3 className="text-sm font-bold mb-4" style={{ color: "#0b1f3a" }}>New Department</h3>
          <div className="grid sm:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5 text-slate-600">Department Name *</label>
              <input type="text" required value={form.department_name}
                onChange={e => setForm(f => ({ ...f, department_name: e.target.value }))}
                className="w-full rounded-xl px-3 py-2 text-sm border focus:outline-none"
                style={{ borderColor: "#e2e8f0" }} placeholder="e.g. Roads and Transportation" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5 text-slate-600">Contact Email</label>
              <input type="email" value={form.contact_email}
                onChange={e => setForm(f => ({ ...f, contact_email: e.target.value }))}
                className="w-full rounded-xl px-3 py-2 text-sm border focus:outline-none"
                style={{ borderColor: "#e2e8f0" }} placeholder="dept@civicpulse.gov" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5 text-slate-600">Description</label>
              <input type="text" value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="w-full rounded-xl px-3 py-2 text-sm border focus:outline-none"
                style={{ borderColor: "#e2e8f0" }} placeholder="Brief description" />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={saving}
              className="px-5 py-2 rounded-xl text-sm font-bold text-white disabled:opacity-60"
              style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>
              {saving ? "Creating..." : "Create Department"}
            </button>
            <button type="button" onClick={() => setShowForm(false)}
              className="px-5 py-2 rounded-xl text-sm font-bold"
              style={{ background: "#f1f5f9", color: "#64748b" }}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-center py-16 text-slate-400 text-sm">Loading departments...</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {departments.map(d => (
            <div key={d.id} className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "#f0fdf4" }}>
                  <Building2 size={18} style={{ color: "#10b981" }} />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm" style={{ color: "#0b1f3a" }}>{d.department_name}</p>
                  {d.contact_email && (
                    <p className="text-xs text-slate-400 mt-0.5 truncate">{d.contact_email}</p>
                  )}
                </div>
              </div>
              {d.description && (
                <p className="text-xs text-slate-500 leading-relaxed mb-3">{d.description}</p>
              )}
              <p className="text-[10px] text-slate-400">
                Created: {new Date(d.created_at).toLocaleDateString()}
              </p>
            </div>
          ))}
          {departments.length === 0 && (
            <div className="col-span-3 text-center py-16 text-slate-400 text-sm">No departments found.</div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
