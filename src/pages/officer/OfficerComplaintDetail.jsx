import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, Calendar, Building2, CheckCircle } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { StatusBadge, TrustBadge } from "../../components/Badges";
import { complaintsAPI, departmentsAPI, usersAPI } from "../../services/api";

const STATUSES = ["Submitted", "Under Review", "Assigned", "In Progress", "Resolved", "Rejected"];
const TRUST_OPTS = ["Pending", "Verified", "Needs Verification", "Suspicious"];
const scpiColor = (s) => s >= 80 ? "#ef4444" : s >= 60 ? "#f97316" : s >= 40 ? "#eab308" : "#22c55e";
const scpiPriority = (s) => s >= 80 ? "Critical" : s >= 60 ? "High" : s >= 40 ? "Medium" : "Low";

export default function OfficerComplaintDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [history, setHistory] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [newStatus, setNewStatus] = useState("");
  const [remarks, setRemarks] = useState("");
  const [newTrust, setNewTrust] = useState("");
  const [deptId, setDeptId] = useState("");
  const [workerId, setWorkerId] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState("");

  useEffect(() => {
    Promise.all([
      complaintsAPI.get(id),
      complaintsAPI.history(id),
      departmentsAPI.list(),
      usersAPI.listFieldworkers(),
    ])
      .then(([c, h, d, u]) => {
        setComplaint(c.data);
        setHistory(h.data);
        setDepartments(d.data);
        setWorkers(u.data);
        setNewStatus(c.data.status);
        setNewTrust(c.data.trust_status);
        setDeptId(c.data.department_id || "");
      })
      .catch(err => { if (err.response?.status === 404) setNotFound(true); })
      .finally(() => setLoading(false));
  }, [id]);

  const saveStatus = async () => {
    setSaving(true);
    try {
      const r = await complaintsAPI.updateStatus(id, { status: newStatus, remarks });
      setComplaint(r.data);
      setHistory(h => [{ id: Date.now(), new_status: newStatus, remarks, created_at: new Date().toISOString() }, ...h]);
      setRemarks("");
      setSaved("Status updated.");
      setTimeout(() => setSaved(""), 3000);
    } catch { setSaved("Failed to update status."); }
    finally { setSaving(false); }
  };

  const saveTrust = async () => {
    setSaving(true);
    try {
      const r = await complaintsAPI.updateTrust(id, { trust_status: newTrust });
      setComplaint(r.data);
      setSaved("CivicTrust status updated.");
      setTimeout(() => setSaved(""), 3000);
    } catch { setSaved("Failed to update trust status."); }
    finally { setSaving(false); }
  };

  const saveDept = async () => {
    if (!deptId) return;
    setSaving(true);
    try {
      const r = await complaintsAPI.assignDepartment(id, { department_id: deptId });
      setComplaint(r.data);
      setSaved("Department assigned.");
      setTimeout(() => setSaved(""), 3000);
    } catch { setSaved("Failed to assign department."); }
    finally { setSaving(false); }
  };

  if (loading) return <DashboardLayout><div className="py-20 text-center text-slate-400 text-sm">Loading...</div></DashboardLayout>;

  if (notFound || !complaint) return (
    <DashboardLayout>
      <div className="text-center py-20">
        <p className="text-4xl mb-3">🔍</p>
        <p className="font-bold text-slate-600">Complaint not found</p>
        <button onClick={() => navigate(-1)} className="mt-4 text-sm font-bold" style={{ color: "#10b981" }}>← Go Back</button>
      </div>
    </DashboardLayout>
  );

  const c = complaint;
  const sc = scpiColor(c.scpi_score);

  return (
    <DashboardLayout>
      <div>
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm font-semibold mb-5 text-slate-500 hover:text-slate-800 transition-colors">
          <ArrowLeft size={16} /> Back
        </button>

        <div className="bg-white rounded-2xl p-6 mb-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <p className="font-mono text-xs font-bold mb-1" style={{ color: "#10b981" }}>#{c.id}</p>
              <h2 className="text-xl font-black" style={{ color: "#0b1f3a" }}>{c.complaint_title}</h2>
              <p className="text-xs text-slate-500 mt-1">Reported by: <span className="font-semibold">{c.citizen_name || "—"}</span></p>
            </div>
            <div className="flex flex-col items-end gap-2 flex-shrink-0">
              <StatusBadge status={c.status} />
              <TrustBadge status={c.trust_status} />
            </div>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed mb-4">{c.description}</p>
          <div className="grid grid-cols-3 gap-3 text-xs">
            {c.location_address && <div className="flex items-center gap-2 text-slate-500"><MapPin size={13} style={{ color: "#10b981" }} />{c.location_address}</div>}
            <div className="flex items-center gap-2 text-slate-500"><Calendar size={13} style={{ color: "#10b981" }} />{new Date(c.created_at).toLocaleDateString()}</div>
            {c.department_name && <div className="flex items-center gap-2 text-slate-500"><Building2 size={13} style={{ color: "#10b981" }} />{c.department_name}</div>}
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 mb-5">
          <div className="bg-white rounded-2xl p-4 text-center shadow-sm" style={{ border: "1px solid #e8edf2" }}>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">SCPI Score</p>
            <p className="text-4xl font-black" style={{ color: sc }}>{Math.round(c.scpi_score)}</p>
            <p className="text-xs font-bold mt-1" style={{ color: sc }}>{scpiPriority(c.scpi_score)}</p>
            <p className="text-[10px] text-slate-400 mt-1">Provisional rule-based score</p>
          </div>
          <div className="bg-white rounded-2xl p-4 text-center shadow-sm" style={{ border: "1px solid #e8edf2" }}>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">CivicTrust</p>
            <div className="flex justify-center"><TrustBadge status={c.trust_status} /></div>
            <p className="text-[10px] text-slate-400 mt-2">Provisional placeholder assessment</p>
          </div>
          <div className="bg-white rounded-2xl p-4 text-center shadow-sm" style={{ border: "1px solid #e8edf2" }}>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Category</p>
            <p className="font-black text-sm" style={{ color: "#0b1f3a" }}>{c.category}</p>
            {c.image_path && (
              <img src={`http://localhost:8000/uploads/${c.image_path}`} alt="Complaint"
                className="mt-3 w-full h-20 object-cover rounded-xl" />
            )}
          </div>
        </div>

        {saved && (
          <div className="flex items-center gap-2 text-sm px-4 py-2.5 rounded-xl mb-4"
            style={{ background: saved.includes("Failed") ? "rgba(239,68,68,0.08)" : "rgba(16,185,129,0.08)",
              border: `1px solid ${saved.includes("Failed") ? "rgba(239,68,68,0.2)" : "rgba(16,185,129,0.25)"}`,
              color: saved.includes("Failed") ? "#ef4444" : "#10b981" }}>
            <CheckCircle size={14} /> {saved}
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-5 mb-5">
          {/* Status update */}
          <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
            <h3 className="text-sm font-bold mb-4" style={{ color: "#0b1f3a" }}>Update Status</h3>
            <div className="flex flex-wrap gap-2 mb-3">
              {STATUSES.map(s => (
                <button key={s} onClick={() => setNewStatus(s)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all"
                  style={newStatus === s
                    ? { background: "#0b1f3a", color: "#fff", borderColor: "#0b1f3a" }
                    : { background: "#f8fafc", color: "#64748b", borderColor: "#e2e8f0" }}>
                  {s}
                </button>
              ))}
            </div>
            <textarea rows={2} placeholder="Remarks (optional)" value={remarks} onChange={e => setRemarks(e.target.value)}
              className="w-full rounded-xl px-3 py-2 text-sm border focus:outline-none resize-none mb-3"
              style={{ borderColor: "#e2e8f0" }} />
            <button onClick={saveStatus} disabled={saving}
              className="px-5 py-2 rounded-xl text-sm font-bold text-white disabled:opacity-60"
              style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>
              {saving ? "Saving..." : "Save Status"}
            </button>
          </div>

          {/* CivicTrust + Department */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
              <h3 className="text-sm font-bold mb-3" style={{ color: "#0b1f3a" }}>Update CivicTrust</h3>
              <div className="flex flex-wrap gap-2 mb-3">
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
              <button onClick={saveTrust} disabled={saving}
                className="px-5 py-2 rounded-xl text-sm font-bold text-white disabled:opacity-60"
                style={{ background: "linear-gradient(135deg,#3b82f6,#2563eb)" }}>
                {saving ? "Saving..." : "Save Trust"}
              </button>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
              <h3 className="text-sm font-bold mb-3" style={{ color: "#0b1f3a" }}>Assign Department</h3>
              <select value={deptId} onChange={e => setDeptId(e.target.value)}
                className="w-full rounded-xl px-3 py-2 text-sm border focus:outline-none bg-white mb-3"
                style={{ borderColor: "#e2e8f0" }}>
                <option value="">Select department...</option>
                {departments.map(d => <option key={d.id} value={d.id}>{d.department_name}</option>)}
              </select>
              <button onClick={saveDept} disabled={saving || !deptId}
                className="px-5 py-2 rounded-xl text-sm font-bold text-white disabled:opacity-60"
                style={{ background: "linear-gradient(135deg,#8b5cf6,#7c3aed)" }}>
                {saving ? "Saving..." : "Assign Department"}
              </button>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
              <h3 className="text-sm font-bold mb-3" style={{ color: "#0b1f3a" }}>Assign Field Worker</h3>
              {workers.length === 0 ? (
                <p className="text-xs text-slate-400 mb-3">No field workers registered yet.</p>
              ) : (
                <select value={workerId} onChange={e => setWorkerId(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-sm border focus:outline-none bg-white mb-3"
                  style={{ borderColor: "#e2e8f0" }}>
                  <option value="">Select field worker...</option>
                  {workers.map(w => <option key={w.id} value={w.id}>{w.full_name} ({w.email})</option>)}
                </select>
              )}
              <button onClick={async () => {
                if (!workerId) return;
                setSaving(true);
                try {
                  await complaintsAPI.assignWorker(id, { worker_id: workerId });
                  setSaved("Field worker assigned successfully.");
                  setWorkerId("");
                  setTimeout(() => setSaved(""), 3000);
                } catch { setSaved("Failed to assign field worker."); }
                finally { setSaving(false); }
              }} disabled={saving || !workerId}
                className="px-5 py-2 rounded-xl text-sm font-bold text-white disabled:opacity-60"
                style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}>
                {saving ? "Assigning..." : "Assign Worker"}
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
          <h3 className="text-sm font-bold mb-5" style={{ color: "#0b1f3a" }}>Status History</h3>
          {history.length === 0 ? (
            <p className="text-sm text-slate-400">No status updates yet.</p>
          ) : (
            <div className="space-y-4">
              {history.map((h, i) => (
                <div key={h.id} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-3 h-3 rounded-full flex-shrink-0 mt-0.5"
                      style={{ background: i === 0 ? "#10b981" : "#e2e8f0" }} />
                    {i < history.length - 1 && <div className="w-0.5 flex-1 mt-1" style={{ background: "#e2e8f0" }} />}
                  </div>
                  <div className="pb-4">
                    <p className="text-sm font-bold" style={{ color: "#0b1f3a" }}>{h.new_status}</p>
                    {h.remarks && <p className="text-xs text-slate-500 mt-0.5">{h.remarks}</p>}
                    <p className="text-[10px] text-slate-400 mt-1">{new Date(h.created_at).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
