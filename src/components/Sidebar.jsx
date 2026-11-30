import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";
import { notificationsAPI } from "../services/api";
import {
  LayoutDashboard, FileText, PlusCircle, MapPin, Bell, User, LogOut,
  ClipboardList, Star, ShieldCheck, Building2, BarChart3, ScrollText,
  Settings, Users, Map, CheckSquare, Upload, Briefcase
} from "lucide-react";

const NAV = {
  citizen: [
    { to: "/citizen/dashboard", label: "Overview", icon: LayoutDashboard },
    { to: "/citizen/submit", label: "Submit Complaint", icon: PlusCircle },
    { to: "/citizen/complaints", label: "My Complaints", icon: FileText },
    { to: "/citizen/track", label: "Track Complaint", icon: MapPin },
    { to: "/citizen/notifications", label: "Notifications", icon: Bell },
    { to: "/citizen/profile", label: "Profile", icon: User },
  ],
  officer: [
    { to: "/officer/dashboard", label: "Overview", icon: LayoutDashboard },
    { to: "/officer/complaints", label: "All Complaints", icon: ClipboardList },
    { to: "/officer/priority", label: "Priority Queue", icon: Star },
    { to: "/officer/civictrust", label: "CivicTrust Review", icon: ShieldCheck },
    { to: "/officer/departments", label: "Department Mgmt", icon: Building2 },
    { to: "/officer/reports", label: "Reports", icon: BarChart3 },
    { to: "/officer/profile", label: "Profile", icon: User },
  ],
  fieldworker: [
    { to: "/worker/dashboard", label: "Overview", icon: LayoutDashboard },
    { to: "/worker/tasks", label: "Assigned Tasks", icon: Briefcase },
    { to: "/worker/inprogress", label: "In Progress", icon: CheckSquare },
    { to: "/worker/completed", label: "Completed Tasks", icon: ClipboardList },
    { to: "/worker/upload", label: "Upload Proof", icon: Upload },
    { to: "/worker/profile", label: "Profile", icon: User },
  ],
  admin: [
    { to: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
    { to: "/admin/complaints", label: "All Complaints", icon: ClipboardList },
    { to: "/admin/departments", label: "Departments", icon: Building2 },
    { to: "/admin/users", label: "Users & Roles", icon: Users },
    { to: "/admin/map", label: "GIS Map", icon: Map },
    { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    { to: "/admin/audit", label: "Audit Logs", icon: ScrollText },
    { to: "/admin/settings", label: "System Settings", icon: Settings },
  ],
};

const ROLE_LABELS = {
  citizen: "Citizen Portal",
  officer: "Municipal Officer",
  fieldworker: "Field Worker",
  admin: "Administrator",
};

const ROLE_COLORS = {
  citizen: "#10b981",
  officer: "#f59e0b",
  fieldworker: "#3b82f6",
  admin: "#8b5cf6",
};

export default function Sidebar({ mobileOpen, onClose }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const links = NAV[user?.role] || [];
  const roleColor = ROLE_COLORS[user?.role] || "#10b981";
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user?.role !== "citizen") return;
    const fetch = () => notificationsAPI.list().then(r => setUnreadCount(r.data.filter(n => !n.is_read).length)).catch(() => {});
    fetch();
    const interval = setInterval(fetch, 10000);
    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={onClose} />
      )}

      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-64 flex flex-col min-h-screen transition-transform duration-300
        ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `} style={{ background: "linear-gradient(180deg,#0b1f3a 0%,#0d2545 60%,#091a30 100%)" }}>

        {/* Brand */}
        <div className="px-6 py-6 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm text-white shadow-lg flex-shrink-0"
              style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>CP</div>
            <div>
              <h1 className="text-base font-black text-white tracking-tight leading-tight">CivicPulse AI</h1>
              <p className="text-xs font-bold tracking-widest uppercase mt-0.5" style={{ color: "#10b981" }}>Smart Civic System</p>
            </div>
          </div>
        </div>

        {/* Role pill */}
        <div className="px-6 py-4 border-b border-white/10 flex-shrink-0">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full"
            style={{ background: roleColor + "20", color: roleColor }}>
            <span className="w-2 h-2 rounded-full" style={{ background: roleColor }} />
            {ROLE_LABELS[user?.role] || "User"}
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {links.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to;
            return (
              <Link key={to} to={to} onClick={onClose}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-150"
                style={active
                  ? { background: "linear-gradient(135deg,#10b981,#059669)", color: "#fff", boxShadow: "0 4px 12px rgba(16,185,129,0.3)" }
                  : { color: "rgba(255,255,255,0.55)" }}
                onMouseEnter={e => { if (!active) { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; e.currentTarget.style.color = "#fff"; } }}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,0.55)"; } }}>
                <Icon size={18} className="flex-shrink-0" />
                <span className="truncate">{label}</span>
                {to === "/citizen/notifications" && unreadCount > 0 && (
                  <span className="ml-auto text-[10px] font-black px-1.5 py-0.5 rounded-full flex-shrink-0"
                    style={{ background: "#ef4444", color: "#fff" }}>{unreadCount}</span>
                )}
                {active && to !== "/citizen/notifications" && <span className="ml-auto w-2 h-2 rounded-full bg-white/60 flex-shrink-0" />}
              </Link>
            );
          })}
        </nav>

        {/* User footer */}
        <div className="px-4 py-5 border-t border-white/10 flex-shrink-0">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-black text-white flex-shrink-0"
              style={{ background: `linear-gradient(135deg,${roleColor},${roleColor}cc)` }}>
              {user?.full_name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-white truncate">{user?.full_name}</p>
              <p className="text-xs truncate" style={{ color: "rgba(255,255,255,0.4)" }}>{user?.email}</p>
            </div>
          </div>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-2 text-sm py-2.5 rounded-xl px-4 font-semibold transition-colors"
            style={{ color: "#f87171", background: "rgba(248,113,113,0.08)" }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(248,113,113,0.18)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(248,113,113,0.08)"}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
