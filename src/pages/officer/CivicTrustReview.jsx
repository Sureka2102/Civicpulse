import { useState, useEffect } from "react";
import { ShieldCheck, AlertCircle, CheckCircle, Info } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { TrustBadge } from "../../components/Badges";
import { complaintsAPI } from "../../services/api";

const scpiColor = (s) => s >= 80 ? "#ef4444" : s >= 60 ? "#f97316" : s >= 40 ? "#eab308" : "#22c55e";

export default function CivicTrustReview() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [newTrust, setNewTrust] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState({});

  useEffect(() => {
    complaintsAPI.list({ limit: 200 })
      .then(r => setComplaints(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSelect = (c) => {
    setSelected(c);
    setNewTrust(c.trust_status);
  };

  const handleSaveTrust = async () => {
    if (!selected || !newTrust) return;
    setSaving(true);
    try {
      const r = await complaintsAPI.updateTrust(selected.id, { trust_status: newTrust });
      setComplaints(cs => cs.map(c => c.id === selected.id ? { ...c, trust_status: newTrust } : c));
      setSelected({ ...selected, trust_status: newTrust });
      setSaved(s => ({ ...s, [selected.id]: newTrust }));
    } catch {
      alert("Failed to update CivicTrust status.");
    } finally {
      setSaving(false);
    }
  };

  const TRUST_OPTS = ["Pending", "Verified", "Needs Verification", "Suspicious"];

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h2 className="text-xl font-black" style={{ color: "#0b1f3a" }}>CivicTrust Review</h2>
        <p className="text-sm text-slate-500 mt-0.5">Review and update complaint verifiability status</p>
        <div className="mt-2 flex items-start gap-2 text-xs p-3 rounded-xl" style={{ background: "#fffbeb", border: "1px solid #fde68a" }}>
          <Info size={13} style={{ color: "#b45309", flexShrink: 0, marginTop: 1 }} />
          <p style={{ color: "#92400e" }}>
            <strong>Important:</strong> A "Suspicious" CivicTrust status does not mean fraud or automatic rejection. It indicates signals that require officer review. SCPI scoring remains independent of CivicTrust status. This is a provisional rule-based placeholder — not a trained AI/ML model.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Complaint list */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden" style={{ border: "1px solid #e8edf2" }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: "#f1f5f9" }}>
            <h3 className="text-sm font-bold" style={{ color: "#0b1f3a" }}>Complaints</h3>
          </div>
          {loading ? (
            <div className="text-center py-12 text-slate-400 text-sm">Loading...</div>
          ) : (
            <div className="divide-y overflow-y-auto" style={{ borderColor: "#f8fafc", maxHeight: "500px" }}>
              {complaints.map(c => (
                <div key={c.id} onClick={() => handleSelect(c)}
                  className="flex items-center gap-3 px-5 py-4 cursor-pointer transition-colors"
                  style={{ background: selected?.id === c.id ? "#f8fffe" : "white" }}>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-mono text-xs font-bold" style={{ color: "#10b981" }}>#{c.id}</span>
                      <TrustBadge status={c.trust_status} />
                    </div>
                    <p className="text-sm font-medium truncate text-slate-700">{c.complaint_title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{c.category} · {new Date(c.created_at).toLocaleDateString()}</p>
                  </div>
                  {saved[c.id] && (
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0" style={{ background: "#f0fdf4", color: "#15803d" }}>
                      Updated
                    </span>
                  )}
                </div>
              ))}
              {complaints.length === 0 && (
                <div className="text-center py-12 text-slate-400 text-sm">No complaints found.</div>
              )}
            </div>
          )}
        </div>

        {/* Detail panel */}
        <div>
          {!selected ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow-sm" style={{ border: "1px solid #e8edf2" }}>
              <ShieldCheck size={40} className="mx-auto mb-3 text-slate-300" />
              <p className="text-sm font-medium text-slate-500">Select a complaint to review its CivicTrust status</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden" style={{ border: "1px solid #e8edf2" }}>
              <div className="px-5 py-4 border-b" style={{ borderColor: "#f1f5f9" }}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-mono text-xs font-bold" style={{ color: "#10b981" }}>#{selected.id}</p>
                    <p className="font-bold text-sm mt-0.5" style={{ color: "#0b1f3a" }}>{selected.complaint_title}</p>
                  </div>
                  <TrustBadge status={selected.trust_status} />
                </div>
              </div>

              <div className="p-5">
                <div className="mb-4 text-xs text-slate-600 space-y-1">
                  <p><span className="font-semibold">Category:</span> {selected.category}</p>
                  <p><span className="font-semibold">Citizen:</span> {selected.citizen_name || "—"}</p>
                  <p><span className="font-semibold">SCPI Score:</span> <span className="font-black" style={{ color: scpiColor(selected.scpi_score) }}>{Math.round(selected.scpi_score)}</span></p>
                  <p><span className="font-semibold">Location:</span> {selected.location_address || "Not provided"}</p>
                  <p><span className="font-semibold">GPS:</span> {selected.latitude && selected.longitude ? `${selected.latitude}, ${selected.longitude}` : "Not provided"}</p>
                  <p><span className="font-semibold">Image:</span> {selected.image_path ? "Attached" : "Not provided"}</p>
                </div>

                <div className="p-3 rounded-xl mb-5 text-xs" style={{ background: "#f8fafc", border: "1px solid #e2e8f0" }}>
                  <p className="font-bold text-slate-600 mb-1">Description</p>
                  <p className="text-slate-500 leading-relaxed">{selected.description}</p>
                </div>

                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Update CivicTrust Status</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {TRUST_OPTS.map(t => (
                    <button key={t} onClick={() => setNewTrust(t)}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all"
                      style={newTrust === t
                        ? { background: "#0b1f3a", color: "#fff", borderColor: "#0b1f3a" }
                        : { background: "#f8fafc", color: "#64748b", borderColor: "#e2e8f0" }}>
                      {t}
                    </button>
                  ))}
                </div>

                <button onClick={handleSaveTrust} disabled={saving}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-60"
                  style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>
                  <CheckCircle size={13} /> {saving ? "Saving..." : "Save CivicTrust Status"}
                </button>

                {saved[selected.id] && (
                  <p className="text-xs mt-3 font-semibold" style={{ color: "#10b981" }}>
                    ✓ Updated to: {saved[selected.id]}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
