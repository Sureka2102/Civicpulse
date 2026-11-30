import { useState } from "react";
import { CheckCircle, AlertCircle } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { authAPI } from "../../services/api";

const ROLE_LABELS = { citizen: "Citizen", officer: "Department Officer", fieldworker: "Field Worker", admin: "Municipal Administrator" };
const ROLE_COLORS = { citizen: "#10b981", officer: "#f59e0b", fieldworker: "#3b82f6", admin: "#8b5cf6" };

export default function Profile() {
  const { user, login } = useAuth();
  const [form, setForm] = useState({
    full_name: user?.full_name || user?.name || "",
    phone_number: user?.phone_number || user?.phone || "",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await authAPI.updateMe(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  const roleColor = ROLE_COLORS[user?.role] || "#10b981";

  return (
    <DashboardLayout>
      <div>
        <div className="mb-6">
          <h2 className="text-xl font-black" style={{ color: "#0b1f3a" }}>Profile</h2>
          <p className="text-sm text-slate-500 mt-0.5">Manage your account information</p>
        </div>

        <div className="bg-white rounded-2xl p-6 mb-5 shadow-sm flex items-center gap-5" style={{ border: "1px solid #e8edf2" }}>
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black text-white flex-shrink-0"
            style={{ background: `linear-gradient(135deg,${roleColor},${roleColor}cc)` }}>
            {(user?.full_name || user?.name || "?")[0].toUpperCase()}
          </div>
          <div>
            <p className="text-lg font-black" style={{ color: "#0b1f3a" }}>{user?.full_name || user?.name}</p>
            <p className="text-sm text-slate-500">{user?.email}</p>
            <span className="inline-flex items-center gap-1.5 mt-2 text-xs font-bold px-2.5 py-1 rounded-full"
              style={{ background: roleColor + "15", color: roleColor }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: roleColor }} />
              {ROLE_LABELS[user?.role] || user?.role}
            </span>
          </div>
        </div>

        <form onSubmit={handleSave} className="bg-white rounded-2xl p-6 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
          <h3 className="text-sm font-bold mb-5" style={{ color: "#0b1f3a" }}>Account Information</h3>

          {saved && (
            <div className="flex items-center gap-2 text-sm px-4 py-3 rounded-xl mb-4"
              style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.25)", color: "#10b981" }}>
              <CheckCircle size={15} /> Profile updated successfully.
            </div>
          )}
          {error && (
            <div className="flex items-center gap-2 text-sm px-4 py-3 rounded-xl mb-4"
              style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#ef4444" }}>
              <AlertCircle size={15} /> {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-slate-700">Full Name</label>
              <input type="text" value={form.full_name}
                onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                className="w-full rounded-xl px-4 py-2.5 text-sm border focus:outline-none transition-all"
                style={{ borderColor: "#e2e8f0" }}
                onFocus={e => e.target.style.borderColor = "#10b981"}
                onBlur={e => e.target.style.borderColor = "#e2e8f0"} />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-slate-700">Email Address</label>
              <input type="email" value={user?.email || ""} disabled
                className="w-full rounded-xl px-4 py-2.5 text-sm border bg-slate-50 text-slate-400 cursor-not-allowed"
                style={{ borderColor: "#e2e8f0" }} />
              <p className="text-xs text-slate-400 mt-1">Email cannot be changed.</p>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-slate-700">Phone Number</label>
              <input type="tel" value={form.phone_number}
                onChange={e => setForm(f => ({ ...f, phone_number: e.target.value }))}
                className="w-full rounded-xl px-4 py-2.5 text-sm border focus:outline-none transition-all"
                style={{ borderColor: "#e2e8f0" }}
                onFocus={e => e.target.style.borderColor = "#10b981"}
                onBlur={e => e.target.style.borderColor = "#e2e8f0"} />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-slate-700">Role</label>
              <input type="text" value={ROLE_LABELS[user?.role] || user?.role} disabled
                className="w-full rounded-xl px-4 py-2.5 text-sm border bg-slate-50 text-slate-400 cursor-not-allowed"
                style={{ borderColor: "#e2e8f0" }} />
              <p className="text-xs text-slate-400 mt-1">Role changes require administrator approval.</p>
            </div>
          </div>

          <button type="submit" disabled={saving}
            className="mt-5 px-6 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60"
            style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
