import { useEffect, useState } from "react";
import { Shield } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import SearchBar from "../../components/SearchBar";
import { usersAPI } from "../../services/api";

const ROLE_COLORS = { citizen: "#10b981", officer: "#f59e0b", fieldworker: "#3b82f6", admin: "#8b5cf6" };
const ROLE_LABELS = { citizen: "Citizen", officer: "Department Officer", fieldworker: "Field Worker", admin: "Administrator" };

export default function UsersRoles() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState(null);
  const [editRole, setEditRole] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    usersAPI.list()
      .then(r => setUsers(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const saveRole = async (id) => {
    setSaving(true);
    try {
      await usersAPI.updateRole(id, editRole);
      setUsers(us => us.map(u => u.id === id ? { ...u, role: editRole } : u));
      setEditId(null);
    } catch {
      alert("Failed to update role.");
    } finally {
      setSaving(false);
    }
  };

  const deactivate = async (id) => {
    if (!window.confirm("Deactivate this user?")) return;
    try {
      await usersAPI.deactivate(id);
      setUsers(us => us.map(u => u.id === id ? { ...u, is_active: false } : u));
    } catch {
      alert("Failed to deactivate user.");
    }
  };

  const filtered = users.filter(u => {
    const s = search.toLowerCase();
    return u.full_name?.toLowerCase().includes(s) || u.email?.toLowerCase().includes(s);
  });

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-black" style={{ color: "#0b1f3a" }}>Users & Roles</h2>
          <p className="text-sm text-slate-500 mt-0.5">{users.length} registered users</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 mb-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search users..." />
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden" style={{ border: "1px solid #e8edf2" }}>
        {loading ? (
          <div className="text-center py-16 text-slate-400 text-sm">Loading users...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "1px solid #f1f5f9" }}>
                  {["User", "Email", "Phone", "Role", "Status", "Actions"].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(u => {
                  const color = ROLE_COLORS[u.role] || "#64748b";
                  return (
                    <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-black text-white flex-shrink-0"
                            style={{ background: `linear-gradient(135deg,${color},${color}cc)` }}>
                            {u.full_name?.[0] || "?"}
                          </div>
                          <span className="font-semibold text-slate-700">{u.full_name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">{u.email}</td>
                      <td className="px-5 py-4 text-xs text-slate-500">{u.phone_number || "—"}</td>
                      <td className="px-5 py-4">
                        {editId === u.id ? (
                          <select value={editRole} onChange={e => setEditRole(e.target.value)}
                            className="px-2 py-1 text-xs rounded-lg border focus:outline-none bg-white" style={{ borderColor: "#e2e8f0" }}>
                            {Object.entries(ROLE_LABELS).map(([val, label]) => (
                              <option key={val} value={val}>{label}</option>
                            ))}
                          </select>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
                            style={{ background: color + "15", color }}>
                            <Shield size={10} />{ROLE_LABELS[u.role] || u.role}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${u.is_active ? "text-emerald-700 bg-emerald-50" : "text-red-600 bg-red-50"}`}>
                          {u.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {editId === u.id ? (
                          <div className="flex gap-2">
                            <button onClick={() => saveRole(u.id)} disabled={saving}
                              className="text-xs font-bold px-3 py-1.5 rounded-lg text-white disabled:opacity-60"
                              style={{ background: "#10b981" }}>
                              {saving ? "..." : "Save"}
                            </button>
                            <button onClick={() => setEditId(null)}
                              className="text-xs font-bold px-3 py-1.5 rounded-lg"
                              style={{ background: "#f1f5f9", color: "#64748b" }}>
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <button onClick={() => { setEditId(u.id); setEditRole(u.role); }}
                              className="text-xs font-bold px-3 py-1.5 rounded-lg"
                              style={{ color: "#8b5cf6", background: "rgba(139,92,246,0.08)" }}>
                              Edit Role
                            </button>
                            {u.is_active && (
                              <button onClick={() => deactivate(u.id)}
                                className="text-xs font-bold px-3 py-1.5 rounded-lg"
                                style={{ color: "#ef4444", background: "rgba(239,68,68,0.08)" }}>
                                Deactivate
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12 text-slate-400 text-sm">No users found.</div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
