import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import DashboardLayout from "../../layouts/DashboardLayout";
import { gisAPI, departmentsAPI } from "../../services/api";

const scpiColor = (s) => s >= 80 ? "#ef4444" : s >= 60 ? "#f97316" : s >= 40 ? "#eab308" : "#22c55e";

const createIcon = (score) => L.divIcon({
  html: `<div style="width:14px;height:14px;border-radius:50%;background:${scpiColor(score)};border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3)"></div>`,
  className: "",
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

export default function GISMap() {
  const [markers, setMarkers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deptFilter, setDeptFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const fetchMarkers = (params = {}) => {
    setLoading(true);
    gisAPI.markers(params)
      .then(r => setMarkers(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    departmentsAPI.list().then(r => setDepartments(r.data)).catch(() => {});
    fetchMarkers();
  }, []);

  const applyFilters = () => {
    const params = {};
    if (deptFilter) params.department_id = deptFilter;
    if (statusFilter) params.status = statusFilter;
    fetchMarkers(params);
  };

  const STATUSES = ["Submitted", "Under Review", "Assigned", "In Progress", "Resolved", "Rejected"];

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h2 className="text-xl font-black" style={{ color: "#0b1f3a" }}>GIS Complaint Map</h2>
        <p className="text-sm text-slate-500 mt-0.5">Geographic distribution of complaints — OpenStreetMap</p>
      </div>

      <div className="bg-white rounded-2xl p-4 mb-4 shadow-sm flex flex-wrap gap-3 items-center" style={{ border: "1px solid #e8edf2" }}>
        <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-xl border bg-white focus:outline-none" style={{ borderColor: "#e2e8f0" }}>
          <option value="">All Departments</option>
          {departments.map(d => <option key={d.id} value={d.id}>{d.department_name}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-xl border bg-white focus:outline-none" style={{ borderColor: "#e2e8f0" }}>
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <button onClick={applyFilters}
          className="px-4 py-2 rounded-xl text-sm font-bold text-white"
          style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>
          Apply Filters
        </button>
        <div className="ml-auto flex flex-wrap gap-3 items-center">
          {[["Critical (80+)", "#ef4444"], ["High (60+)", "#f97316"], ["Medium (40+)", "#eab308"], ["Low", "#22c55e"]].map(([label, color]) => (
            <span key={label} className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <span className="w-3 h-3 rounded-full border-2 border-white shadow" style={{ background: color }} />{label}
            </span>
          ))}
          <span className="text-xs text-slate-400">{loading ? "Loading..." : `${markers.length} complaints`}</span>
        </div>
      </div>

      <div className="rounded-2xl overflow-hidden shadow-sm" style={{ border: "1px solid #e8edf2" }}>
        <MapContainer center={[3.1390, 101.6869]} zoom={12} style={{ height: "500px", width: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {markers.map(m => (
            <Marker key={m.id} position={[m.latitude, m.longitude]} icon={createIcon(m.scpi_score)}>
              <Popup>
                <div style={{ minWidth: "160px", fontFamily: "system-ui, sans-serif" }}>
                  <p style={{ fontWeight: "800", fontSize: "11px", color: "#10b981", marginBottom: "4px" }}>#{m.id}</p>
                  <p style={{ fontWeight: "600", fontSize: "12px", color: "#0b1f3a", marginBottom: "8px" }}>{m.complaint_title}</p>
                  <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", marginBottom: "6px" }}>
                    <span style={{ fontSize: "10px", padding: "2px 8px", borderRadius: "999px", background: "#f0fdf4", color: "#15803d", fontWeight: "700" }}>{m.category}</span>
                    <span style={{ fontSize: "10px", padding: "2px 8px", borderRadius: "999px", background: "#f8fafc", color: "#64748b", fontWeight: "600" }}>{m.status}</span>
                  </div>
                  <p style={{ fontSize: "10px", color: "#94a3b8" }}>
                    SCPI: <strong style={{ color: scpiColor(m.scpi_score) }}>{Math.round(m.scpi_score)}</strong>
                    {" · "}Trust: <strong>{m.trust_status}</strong>
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </DashboardLayout>
  );
}
