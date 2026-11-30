import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { StatusBadge, TrustBadge } from "../../components/Badges";
import { complaintsAPI } from "../../services/api";

export default function TrackComplaint() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setLoading(true);
    setNotFound(false);
    setResult(null);
    try {
      const id = trimmed.replace(/^#/, "");
      const [c, h] = await Promise.all([complaintsAPI.get(id), complaintsAPI.history(id)]);
      setResult(c.data);
      setHistory(h.data);
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div>
        <div className="mb-6">
          <h2 className="text-xl font-black" style={{ color: "#0b1f3a" }}>Track Complaint</h2>
          <p className="text-sm text-slate-500 mt-0.5">Enter your complaint ID to check its current status</p>
        </div>

        <form onSubmit={handleSearch} className="bg-white rounded-2xl p-5 mb-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
          <label className="block text-sm font-semibold mb-2 text-slate-700">Complaint ID</label>
          <div className="flex gap-3">
            <input type="text" placeholder="e.g. 1, 2, 3..." value={query} onChange={e => setQuery(e.target.value)}
              className="flex-1 rounded-xl px-4 py-2.5 text-sm border focus:outline-none transition-all"
              style={{ borderColor: "#e2e8f0" }}
              onFocus={e => e.target.style.borderColor = "#10b981"}
              onBlur={e => e.target.style.borderColor = "#e2e8f0"} />
            <button type="submit" disabled={loading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60"
              style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>
              <Search size={15} /> {loading ? "Searching..." : "Track"}
            </button>
          </div>
          <p className="text-xs text-slate-400 mt-2">Enter the numeric complaint ID shown in your complaints list.</p>
        </form>

        {notFound && (
          <div className="bg-white rounded-2xl p-6 text-center shadow-sm" style={{ border: "1px solid #e8edf2" }}>
            <p className="text-3xl mb-2">🔍</p>
            <p className="font-bold text-slate-600">Complaint not found</p>
            <p className="text-sm text-slate-400 mt-1">No complaint found with ID "{query}"</p>
          </div>
        )}

        {result && (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden" style={{ border: "1px solid #e8edf2" }}>
            <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: "#f1f5f9" }}>
              <div>
                <p className="font-mono text-xs font-bold" style={{ color: "#10b981" }}>#{result.id}</p>
                <p className="font-bold text-sm mt-0.5" style={{ color: "#0b1f3a" }}>{result.complaint_title}</p>
              </div>
              <div className="flex gap-2 flex-wrap justify-end">
                <StatusBadge status={result.status} />
                <TrustBadge status={result.trust_status} />
              </div>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-2 gap-4 mb-5 text-sm">
                <div><p className="text-xs text-slate-400 mb-0.5">Category</p><p className="font-semibold text-slate-700">{result.category}</p></div>
                <div><p className="text-xs text-slate-400 mb-0.5">Department</p><p className="font-semibold text-slate-700">{result.department_name || "Unassigned"}</p></div>
                <div><p className="text-xs text-slate-400 mb-0.5">Submitted</p><p className="font-semibold text-slate-700">{new Date(result.created_at).toLocaleDateString()}</p></div>
                <div><p className="text-xs text-slate-400 mb-0.5">SCPI Score</p>
                  <p className="font-black" style={{ color: result.scpi_score >= 80 ? "#ef4444" : result.scpi_score >= 60 ? "#f97316" : "#eab308" }}>
                    {Math.round(result.scpi_score)}
                  </p>
                </div>
              </div>
              {history.length > 0 && (
                <div className="space-y-3 mb-4">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Status History</p>
                  {history.map((h, i) => (
                    <div key={h.id} className="flex gap-3 items-start">
                      <div className="w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0"
                        style={{ background: i === 0 ? "#10b981" : "#e2e8f0" }} />
                      <div>
                        <p className="text-xs font-bold text-slate-700">{h.new_status}</p>
                        {h.remarks && <p className="text-[10px] text-slate-500">{h.remarks}</p>}
                        <p className="text-[10px] text-slate-400">{new Date(h.created_at).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <button onClick={() => navigate(`/citizen/complaint/${result.id}`)}
                className="w-full py-2.5 rounded-xl text-sm font-bold text-white"
                style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>
                View Full Details
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
