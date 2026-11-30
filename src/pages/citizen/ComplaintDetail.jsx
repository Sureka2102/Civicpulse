import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, Calendar, Building2, AlertCircle } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { StatusBadge, TrustBadge } from "../../components/Badges";
import { complaintsAPI } from "../../services/api";

const scpiColor = (s) => s >= 80 ? "#ef4444" : s >= 60 ? "#f97316" : s >= 40 ? "#eab308" : "#22c55e";

export default function ComplaintDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    Promise.all([complaintsAPI.get(id), complaintsAPI.history(id)])
      .then(([c, h]) => { setComplaint(c.data); setHistory(h.data); })
      .catch(err => { if (err.response?.status === 404) setNotFound(true); })
      .finally(() => setLoading(false));
  }, [id]);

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
            </div>
            <div className="flex flex-col items-end gap-2 flex-shrink-0">
              <StatusBadge status={c.status} />
            </div>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed mb-4">{c.description}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            {c.location_address && (
              <div className="flex items-center gap-2 text-slate-500">
                <MapPin size={13} style={{ color: "#10b981" }} />
                <span>{c.location_address}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-slate-500">
              <Calendar size={13} style={{ color: "#10b981" }} />
              <span>{new Date(c.created_at).toLocaleDateString()}</span>
            </div>
            {c.department_name && (
              <div className="flex items-center gap-2 text-slate-500">
                <Building2 size={13} style={{ color: "#10b981" }} />
                <span>{c.department_name}</span>
              </div>
            )}
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-5 mb-5">
          <div className="bg-white rounded-2xl p-5 shadow-sm text-center" style={{ border: "1px solid #e8edf2" }}>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">SCPI Score</p>
            <p className="text-5xl font-black" style={{ color: sc }}>{Math.round(c.scpi_score)}</p>
            <p className="text-xs text-slate-400 mt-1">out of 100</p>
            <div className="mt-3 w-full rounded-full h-2" style={{ background: "#f1f5f9" }}>
              <div className="h-2 rounded-full" style={{ width: `${c.scpi_score}%`, background: sc }} />
            </div>
            <p className="text-[10px] mt-2 text-slate-400">Provisional rule-based score</p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm text-center" style={{ border: "1px solid #e8edf2" }}>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">CivicTrust Status</p>
            <div className="flex justify-center mb-2">
              <TrustBadge status={c.trust_status} />
            </div>
            <p className="text-xs text-slate-500 leading-relaxed mt-2">
              {c.trust_status === "Verified" && "Complaint signals are consistent and verifiable."}
              {c.trust_status === "Needs Verification" && "Some signals require additional review."}
              {c.trust_status === "Suspicious" && "GPS or other signals show inconsistencies."}
              {c.trust_status === "Pending" && "Awaiting CivicTrust assessment."}
            </p>
            <p className="text-[10px] mt-2 text-slate-400">Provisional placeholder assessment</p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm text-center" style={{ border: "1px solid #e8edf2" }}>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Category</p>
            <p className="text-lg font-black" style={{ color: "#0b1f3a" }}>{c.category}</p>
            {c.department_name && <p className="text-xs text-slate-500 mt-1">{c.department_name}</p>}
            {c.image_path && (
              <img src={`http://localhost:8000/uploads/${c.image_path}`} alt="Complaint"
                className="mt-3 w-full h-24 object-cover rounded-xl" />
            )}
          </div>
        </div>

        {c.trust_status === "Suspicious" && (
          <div className="rounded-2xl p-4 mb-5 flex items-start gap-3" style={{ background: "#fffbeb", border: "1px solid #fde68a" }}>
            <AlertCircle size={16} style={{ color: "#b45309", flexShrink: 0, marginTop: 1 }} />
            <div>
              <p className="text-sm font-bold" style={{ color: "#92400e" }}>Note on Suspicious Status</p>
              <p className="text-xs mt-1" style={{ color: "#a16207" }}>
                A "Suspicious" CivicTrust status does not mean your complaint is rejected. It means certain signals require additional verification by a municipal officer. Your complaint remains active and will be reviewed.
              </p>
            </div>
          </div>
        )}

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
                      style={{ background: i === 0 ? "#10b981" : "#e2e8f0", border: `2px solid ${i === 0 ? "#10b981" : "#e2e8f0"}` }} />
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
