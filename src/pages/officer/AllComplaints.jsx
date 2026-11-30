import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { StatusBadge, TrustBadge } from "../../components/Badges";
import SearchBar from "../../components/SearchBar";
import { complaintsAPI } from "../../services/api";

const CATEGORIES = ["Roads", "Drainage", "Garbage", "Water Supply", "Streetlights", "Public Health", "Other"];
const scpiColor = (s) => s >= 80 ? "#ef4444" : s >= 60 ? "#f97316" : s >= 40 ? "#eab308" : "#22c55e";
const scpiPriority = (s) => s >= 80 ? "Critical" : s >= 60 ? "High" : s >= 40 ? "Medium" : "Low";

export default function AllComplaints() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");
  const [filterTrust, setFilterTrust] = useState("All");

  useEffect(() => {
    complaintsAPI.list({ limit: 200 })
      .then(r => setComplaints(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = complaints.filter(c => {
    const s = search.toLowerCase();
    const matchSearch = c.complaint_title?.toLowerCase().includes(s) || String(c.id).includes(s) || c.citizen_name?.toLowerCase().includes(s);
    const matchCat = filterCat === "All" || c.category === filterCat;
    const matchTrust = filterTrust === "All" || c.trust_status === filterTrust;
    return matchSearch && matchCat && matchTrust;
  });

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-black" style={{ color: "#0b1f3a" }}>All Complaints</h2>
          <p className="text-sm text-slate-500 mt-0.5">{filtered.length} of {complaints.length} complaints</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 mb-5 shadow-sm flex flex-wrap gap-3 items-center" style={{ border: "1px solid #e8edf2" }}>
        <div className="flex-1 min-w-48">
          <SearchBar value={search} onChange={setSearch} placeholder="Search by ID, title, citizen..." />
        </div>
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
          className="px-3 py-2 text-sm rounded-xl border bg-white focus:outline-none" style={{ borderColor: "#e2e8f0" }}>
          <option value="All">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={filterTrust} onChange={e => setFilterTrust(e.target.value)}
          className="px-3 py-2 text-sm rounded-xl border bg-white focus:outline-none" style={{ borderColor: "#e2e8f0" }}>
          <option value="All">All Trust Status</option>
          {["Verified","Needs Verification","Suspicious","Pending"].map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden" style={{ border: "1px solid #e8edf2" }}>
        {loading ? (
          <div className="text-center py-16 text-slate-400 text-sm">Loading complaints...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "1px solid #f1f5f9" }}>
                  {["ID","Citizen","Complaint","Category","Date","CivicTrust","SCPI","Priority","Status","Action"].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-xs font-bold whitespace-nowrap" style={{ color: "#10b981" }}>#{c.id}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">{c.citizen_name || "—"}</td>
                    <td className="px-4 py-3.5 max-w-xs"><p className="truncate text-sm font-medium text-slate-700">{c.complaint_title}</p></td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">{c.category}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-400 whitespace-nowrap">{new Date(c.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap"><TrustBadge status={c.trust_status} /></td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="font-black text-sm" style={{ color: scpiColor(c.scpi_score) }}>{Math.round(c.scpi_score)}</span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="text-xs font-bold" style={{ color: scpiColor(c.scpi_score) }}>{scpiPriority(c.scpi_score)}</span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap"><StatusBadge status={c.status} /></td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <button onClick={() => navigate(`/officer/complaint/${c.id}`)}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg" style={{ color: "#10b981", background: "rgba(16,185,129,0.08)" }}>
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12 text-slate-400">
                <p className="text-3xl mb-2">📋</p>
                <p className="text-sm">No complaints match your filters.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
