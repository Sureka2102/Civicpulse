import { useState, useEffect } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { StatusBadge, TrustBadge } from "../../components/Badges";
import SearchBar from "../../components/SearchBar";
import { complaintsAPI } from "../../services/api";

const CATEGORIES = ["Roads", "Drainage", "Garbage", "Water Supply", "Streetlights", "Public Health", "Other"];
const scpiColor = (s) => s >= 80 ? "#ef4444" : s >= 60 ? "#f97316" : s >= 40 ? "#eab308" : "#22c55e";
const scpiPriority = (s) => s >= 80 ? "Critical" : s >= 60 ? "High" : s >= 40 ? "Medium" : "Low";

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");

  useEffect(() => {
    complaintsAPI.list({ limit: 200 })
      .then(r => setComplaints(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = complaints.filter(c => {
    const s = search.toLowerCase();
    const matchSearch = c.complaint_title?.toLowerCase().includes(s) ||
      String(c.id).includes(s) ||
      c.citizen_name?.toLowerCase().includes(s);
    const matchCat = filterCat === "All" || c.category === filterCat;
    const matchStatus = filterStatus === "All" || c.status === filterStatus;
    return matchSearch && matchCat && matchStatus;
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
          <SearchBar value={search} onChange={setSearch} placeholder="Search complaints..." />
        </div>
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
          className="px-3 py-2 text-sm rounded-xl border bg-white focus:outline-none" style={{ borderColor: "#e2e8f0" }}>
          <option value="All">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="px-3 py-2 text-sm rounded-xl border bg-white focus:outline-none" style={{ borderColor: "#e2e8f0" }}>
          <option value="All">All Statuses</option>
          {["Submitted","Under Review","Assigned","In Progress","Resolved","Rejected"].map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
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
                  {["ID","Citizen","Title","Category","Dept","Date","CivicTrust","SCPI","Priority","Status"].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs font-bold whitespace-nowrap" style={{ color: "#8b5cf6" }}>#{c.id}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{c.citizen_name || "—"}</td>
                    <td className="px-4 py-3 max-w-xs"><p className="truncate text-sm font-medium text-slate-700">{c.complaint_title}</p></td>
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{c.category}</td>
                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap max-w-[120px]">
                      <p className="truncate">{c.department_name || "Unassigned"}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">{new Date(c.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-3 whitespace-nowrap"><TrustBadge status={c.trust_status} /></td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="font-black text-sm" style={{ color: scpiColor(c.scpi_score) }}>{Math.round(c.scpi_score)}</span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-xs font-bold" style={{ color: scpiColor(c.scpi_score) }}>{scpiPriority(c.scpi_score)}</span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap"><StatusBadge status={c.status} /></td>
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
