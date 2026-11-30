import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PlusCircle } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { StatusBadge } from "../../components/Badges";
import SearchBar from "../../components/SearchBar";
import { complaintsAPI } from "../../services/api";

const CATEGORIES = ["Roads", "Drainage", "Garbage", "Water Supply", "Streetlights", "Public Health", "Other"];
const STATUSES = ["All", "Submitted", "Under Review", "Assigned", "In Progress", "Resolved", "Rejected"];

export default function MyComplaints() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");

  useEffect(() => {
    complaintsAPI.list()
      .then(r => setComplaints(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = complaints.filter(c => {
    const matchSearch = c.complaint_title?.toLowerCase().includes(search.toLowerCase()) || String(c.id).includes(search);
    const matchCat = filterCat === "All" || c.category === filterCat;
    const matchStatus = filterStatus === "All" || c.status === filterStatus;
    return matchSearch && matchCat && matchStatus;
  });

  const scpiColor = (s) => s >= 80 ? "#ef4444" : s >= 60 ? "#f97316" : "#eab308";

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-black" style={{ color: "#0b1f3a" }}>My Complaints</h2>
          <p className="text-sm text-slate-500 mt-0.5">{complaints.length} total complaints submitted</p>
        </div>
        <button onClick={() => navigate("/citizen/submit")}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white"
          style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>
          <PlusCircle size={15} /> New Complaint
        </button>
      </div>

      <div className="bg-white rounded-2xl p-4 mb-5 shadow-sm flex flex-wrap gap-3 items-center" style={{ border: "1px solid #e8edf2" }}>
        <div className="flex-1 min-w-48">
          <SearchBar value={search} onChange={setSearch} placeholder="Search complaints..." />
        </div>
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
          className="px-3 py-2 text-sm rounded-xl border bg-white focus:outline-none" style={{ borderColor: "#e2e8f0" }}>
          <option value="All">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="px-3 py-2 text-sm rounded-xl border bg-white focus:outline-none" style={{ borderColor: "#e2e8f0" }}>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden" style={{ border: "1px solid #e8edf2" }}>
        {loading ? (
          <div className="text-center py-16 text-slate-400 text-sm">Loading complaints...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <p className="text-4xl mb-3">📋</p>
            <p className="text-sm font-medium">No complaints found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "1px solid #f1f5f9" }}>
                  {["ID","Title","Category","Date","Status","SCPI","Action"].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-xs font-bold" style={{ color: "#10b981" }}>#{c.id}</td>
                    <td className="px-4 py-3.5 font-medium text-slate-700 max-w-xs">
                      <p className="truncate">{c.complaint_title}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">{c.category}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-400">{new Date(c.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-3.5"><StatusBadge status={c.status} /></td>
                    <td className="px-4 py-3.5">
                      <span className="font-black text-sm" style={{ color: scpiColor(c.scpi_score) }}>
                        {Math.round(c.scpi_score)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <button onClick={() => navigate(`/citizen/complaint/${c.id}`)}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
                        style={{ color: "#10b981", background: "rgba(16,185,129,0.08)" }}>
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
