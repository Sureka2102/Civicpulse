import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { AlertCircle, Eye, EyeOff } from "lucide-react";

const ROLE_REDIRECTS = {
  citizen: "/citizen/dashboard",
  officer: "/officer/dashboard",
  fieldworker: "/worker/dashboard",
  admin: "/admin/dashboard",
};

const DEMO_CREDS = [
  { role: "Citizen", key: "citizen", email: "citizen@civicpulse.com", color: "#10b981" },
  { role: "Officer", key: "officer", email: "officer@civicpulse.com", color: "#f59e0b" },
  { role: "Field Worker", key: "fieldworker", email: "worker@civicpulse.com", color: "#3b82f6" },
  { role: "Admin", key: "admin", email: "admin@civicpulse.com", color: "#8b5cf6" },
];

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, loginAs } = useAuth();
  const navigate = useNavigate();


  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await login(form.email, form.password);
    setLoading(false);
    if (result.success) navigate(ROLE_REDIRECTS[result.user.role] || "/citizen/dashboard");
    else setError(result.error);
  };

  const handleDemoLogin = async (roleKey) => {
    setLoading(true);
    const user = await loginAs(roleKey);
    setLoading(false);
    if (user) navigate(ROLE_REDIRECTS[user.role] || "/citizen/dashboard");
    else setError("Demo login failed. Please ensure the backend is running and demo users are seeded.");
  };

  return (
    <div className="min-h-screen flex" style={{ background: "#0b1f3a" }}>
      {/* Left branding */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] p-14 text-white relative overflow-hidden"
        style={{ background: "linear-gradient(145deg,#0d2545 0%,#0b3d2e 100%)" }}>
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full opacity-10" style={{ background: "radial-gradient(circle,#10b981,transparent)" }} />
        <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full opacity-10" style={{ background: "radial-gradient(circle,#10b981,transparent)" }} />

        <Link to="/" className="flex items-center gap-3 relative z-10">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-base shadow-lg"
            style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>CP</div>
          <div>
            <span className="font-black text-xl">CivicPulse AI</span>
            <p className="text-xs font-bold tracking-widest uppercase" style={{ color: "#10b981" }}>Municipal Intelligence</p>
          </div>
        </Link>

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mb-8"
            style={{ background: "rgba(16,185,129,0.15)", color: "#10b981", border: "1px solid rgba(16,185,129,0.3)" }}>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> AI-Powered Platform
          </div>
          <h1 className="text-5xl font-black leading-tight mb-5">Smart Civic<br />Priority<br />Management</h1>
          <p className="text-base leading-relaxed mb-10" style={{ color: "rgba(255,255,255,0.55)" }}>
            AI-powered complaint intelligence for modern municipalities. Real-time prioritization, trust scoring, and automated department routing.
          </p>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "AI Analysis", desc: "Instant category & severity" },
              { label: "SCPI Scoring", desc: "6-factor priority index" },
              { label: "CivicTrust", desc: "Complaint verifiability" },
              { label: "Live Map", desc: "Real-time GIS mapping" },
            ].map(f => (
              <div key={f.label} className="rounded-xl p-4" style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <p className="font-bold text-base">{f.label}</p>
                <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.45)" }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="text-sm relative z-10" style={{ color: "rgba(255,255,255,0.25)" }}>© 2024 CivicPulse AI · Municipal Intelligence Platform</p>
      </div>

      {/* Right login panel */}
      <div className="flex-1 flex items-center justify-center p-10">
        <div className="w-full max-w-md">
          <Link to="/" className="lg:hidden flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white"
              style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>CP</div>
            <span className="font-black text-white text-xl">CivicPulse AI</span>
          </Link>

          <h2 className="text-3xl font-black text-white mb-2">Welcome Back</h2>
          <p className="text-base mb-8" style={{ color: "rgba(255,255,255,0.45)" }}>Sign in to your civic management portal</p>

          {error && (
            <div className="flex items-center gap-3 text-base px-5 py-4 rounded-xl mb-6"
              style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", color: "#f87171" }}>
              <AlertCircle size={18} /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-base font-semibold mb-2" style={{ color: "rgba(255,255,255,0.75)" }}>Email Address</label>
              <input type="email" required placeholder="you@example.com" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl px-5 py-3.5 text-base text-white placeholder-slate-500 focus:outline-none transition-all"
                style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)" }}
                onFocus={e => e.target.style.borderColor = "#10b981"}
                onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.12)"} />
            </div>
            <div>
              <label className="block text-base font-semibold mb-2" style={{ color: "rgba(255,255,255,0.75)" }}>Password</label>
              <div className="relative">
                <input type={showPw ? "text" : "password"} required placeholder="••••••••" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className="w-full rounded-xl px-5 py-3.5 pr-12 text-base text-white placeholder-slate-500 focus:outline-none transition-all"
                  style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)" }}
                  onFocus={e => e.target.style.borderColor = "#10b981"}
                  onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.12)"} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <div className="flex justify-end mt-2">
                <Link to="/forgot-password" className="text-sm font-semibold" style={{ color: "#10b981" }}>Forgot password?</Link>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full font-bold py-4 rounded-xl text-base text-white mt-2 disabled:opacity-60"
              style={{ background: "linear-gradient(135deg,#10b981,#059669)", boxShadow: "0 8px 24px rgba(16,185,129,0.35)" }}>
              {loading ? "Signing in..." : "Sign In →"}
            </button>
          </form>

          <p className="text-center text-base mt-6" style={{ color: "rgba(255,255,255,0.4)" }}>
            No account?{" "}
            <Link to="/register" className="font-semibold" style={{ color: "#10b981" }}>Register here</Link>
          </p>

          {/* Demo credentials */}
          <div className="mt-8 rounded-xl p-5" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <p className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: "rgba(255,255,255,0.35)" }}>
              Quick Demo Access
            </p>
            <div className="grid grid-cols-2 gap-3">
              {DEMO_CREDS.map(({ role, key, email, color }) => (
                <button key={key} onClick={() => handleDemoLogin(key)}
                  className="text-left px-4 py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{ background: color + "15", color, border: `1px solid ${color}30` }}
                  onMouseEnter={e => e.currentTarget.style.background = color + "28"}
                  onMouseLeave={e => e.currentTarget.style.background = color + "15"}>
                  <p className="font-bold text-base">{role}</p>
                  <p className="text-xs opacity-70 truncate mt-0.5">{email}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
