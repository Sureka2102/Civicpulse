import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { AlertCircle, CheckCircle, Eye, EyeOff } from "lucide-react";

const ROLES = [
  { value: "citizen", label: "Citizen", desc: "Report and track civic issues", color: "#10b981" },
  { value: "officer", label: "Department Officer", desc: "Manage and review complaints", color: "#f59e0b" },
  { value: "fieldworker", label: "Field Worker", desc: "Execute and resolve tasks", color: "#3b82f6" },
  { value: "admin", label: "Municipal Admin", desc: "Full system administration", color: "#8b5cf6" },
];

const ROLE_REDIRECTS = {
  citizen: "/citizen/dashboard",
  officer: "/officer/dashboard",
  fieldworker: "/worker/dashboard",
  admin: "/admin/dashboard",
};

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "", role: "citizen" });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [success, setSuccess] = useState(false);
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Full name is required";
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = "Valid email required";
    if (!form.phone.trim()) e.phone = "Phone number is required";
    if (form.password.length < 6) e.password = "Password must be at least 6 characters";
    if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords do not match";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setLoading(true);
    const result = await register({
      full_name: form.name,
      email: form.email,
      password: form.password,
      phone_number: form.phone || undefined,
      role: form.role,
    });
    setLoading(false);
    if (result.success) {
      setSuccess(true);
      setTimeout(() => navigate(ROLE_REDIRECTS[result.user.role] || "/citizen/dashboard"), 1200);
    } else {
      setApiError(result.error);
    }
  };

  const set = (key, val) => { setForm(f => ({ ...f, [key]: val })); setErrors(e => ({ ...e, [key]: "" })); };

  const inputBase = "w-full rounded-xl px-5 py-3.5 text-base text-white placeholder-slate-500 focus:outline-none transition-all";
  const inputStyle = { background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)" };

  return (
    <div className="min-h-screen flex" style={{ background: "#0b1f3a" }}>
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-[40%] p-14 text-white relative overflow-hidden"
        style={{ background: "linear-gradient(145deg,#0d2545 0%,#0b3d2e 100%)" }}>
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full opacity-10" style={{ background: "radial-gradient(circle,#10b981,transparent)" }} />
        <Link to="/" className="flex items-center gap-3 relative z-10">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-base"
            style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>CP</div>
          <div>
            <span className="font-black text-xl">CivicPulse AI</span>
            <p className="text-xs font-bold tracking-widest uppercase" style={{ color: "#10b981" }}>Municipal Intelligence</p>
          </div>
        </Link>
        <div className="relative z-10">
          <h1 className="text-5xl font-black leading-tight mb-5">Join the Civic<br />Intelligence<br />Network</h1>
          <p className="text-base leading-relaxed mb-8" style={{ color: "rgba(255,255,255,0.5)" }}>
            Register to access the CivicPulse AI platform. Choose your role to get the right tools for your responsibilities.
          </p>
          <div className="space-y-3">
            {ROLES.map(r => (
              <div key={r.value} className="rounded-xl p-4" style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: r.color }} />
                  <p className="font-bold text-base">{r.label}</p>
                </div>
                <p className="text-sm mt-1 ml-5" style={{ color: "rgba(255,255,255,0.45)" }}>{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="text-sm relative z-10" style={{ color: "rgba(255,255,255,0.25)" }}>© 2024 CivicPulse AI</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-10 overflow-y-auto">
        <div className="w-full max-w-md py-6">
          <Link to="/" className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white"
              style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>CP</div>
            <span className="font-black text-white text-xl">CivicPulse AI</span>
          </Link>

          <h2 className="text-3xl font-black text-white mb-2">Create Account</h2>
          <p className="text-base mb-7" style={{ color: "rgba(255,255,255,0.45)" }}>Join the CivicPulse AI platform</p>

          {success && (
            <div className="flex items-center gap-3 text-base px-5 py-4 rounded-xl mb-6"
              style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", color: "#10b981" }}>
              <CheckCircle size={18} /> Account created! Redirecting to dashboard...
            </div>
          )}
          {apiError && (
            <div className="flex items-center gap-3 text-base px-5 py-4 rounded-xl mb-6"
              style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", color: "#f87171" }}>
              <AlertCircle size={18} /> {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-base font-semibold mb-2" style={{ color: "rgba(255,255,255,0.75)" }}>Full Name</label>
              <input type="text" placeholder="Your full name" value={form.name} onChange={e => set("name", e.target.value)}
                className={inputBase} style={{ ...inputStyle, borderColor: errors.name ? "#ef4444" : "rgba(255,255,255,0.12)" }}
                onFocus={e => e.target.style.borderColor = "#10b981"} onBlur={e => e.target.style.borderColor = errors.name ? "#ef4444" : "rgba(255,255,255,0.12)"} />
              {errors.name && <p className="text-sm mt-1.5 flex items-center gap-1" style={{ color: "#f87171" }}><AlertCircle size={13} />{errors.name}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-base font-semibold mb-2" style={{ color: "rgba(255,255,255,0.75)" }}>Email Address</label>
              <input type="email" placeholder="you@example.com" value={form.email} onChange={e => set("email", e.target.value)}
                className={inputBase} style={{ ...inputStyle, borderColor: errors.email ? "#ef4444" : "rgba(255,255,255,0.12)" }}
                onFocus={e => e.target.style.borderColor = "#10b981"} onBlur={e => e.target.style.borderColor = errors.email ? "#ef4444" : "rgba(255,255,255,0.12)"} />
              {errors.email && <p className="text-sm mt-1.5 flex items-center gap-1" style={{ color: "#f87171" }}><AlertCircle size={13} />{errors.email}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-base font-semibold mb-2" style={{ color: "rgba(255,255,255,0.75)" }}>Phone Number</label>
              <input type="tel" placeholder="+60-12-345-6789" value={form.phone} onChange={e => set("phone", e.target.value)}
                className={inputBase} style={{ ...inputStyle, borderColor: errors.phone ? "#ef4444" : "rgba(255,255,255,0.12)" }}
                onFocus={e => e.target.style.borderColor = "#10b981"} onBlur={e => e.target.style.borderColor = errors.phone ? "#ef4444" : "rgba(255,255,255,0.12)"} />
              {errors.phone && <p className="text-sm mt-1.5 flex items-center gap-1" style={{ color: "#f87171" }}><AlertCircle size={13} />{errors.phone}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-base font-semibold mb-2" style={{ color: "rgba(255,255,255,0.75)" }}>Password</label>
              <div className="relative">
                <input type={showPw ? "text" : "password"} placeholder="Min. 6 characters" value={form.password} onChange={e => set("password", e.target.value)}
                  className={`${inputBase} pr-12`} style={{ ...inputStyle, borderColor: errors.password ? "#ef4444" : "rgba(255,255,255,0.12)" }}
                  onFocus={e => e.target.style.borderColor = "#10b981"} onBlur={e => e.target.style.borderColor = errors.password ? "#ef4444" : "rgba(255,255,255,0.12)"} />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="text-sm mt-1.5 flex items-center gap-1" style={{ color: "#f87171" }}><AlertCircle size={13} />{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-base font-semibold mb-2" style={{ color: "rgba(255,255,255,0.75)" }}>Confirm Password</label>
              <input type="password" placeholder="Repeat password" value={form.confirmPassword} onChange={e => set("confirmPassword", e.target.value)}
                className={inputBase} style={{ ...inputStyle, borderColor: errors.confirmPassword ? "#ef4444" : "rgba(255,255,255,0.12)" }}
                onFocus={e => e.target.style.borderColor = "#10b981"} onBlur={e => e.target.style.borderColor = errors.confirmPassword ? "#ef4444" : "rgba(255,255,255,0.12)"} />
              {errors.confirmPassword && <p className="text-sm mt-1.5 flex items-center gap-1" style={{ color: "#f87171" }}><AlertCircle size={13} />{errors.confirmPassword}</p>}
            </div>

            {/* Role */}
            <div>
              <label className="block text-base font-semibold mb-3" style={{ color: "rgba(255,255,255,0.75)" }}>Select Role</label>
              <div className="grid grid-cols-2 gap-3">
                {ROLES.map(r => (
                  <button type="button" key={r.value} onClick={() => set("role", r.value)}
                    className="py-3 px-4 rounded-xl text-sm font-bold border transition-all text-left"
                    style={form.role === r.value
                      ? { background: r.color + "20", borderColor: r.color, color: r.color }
                      : { background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.45)" }}>
                    <p className="text-base">{r.label}</p>
                    <p className="font-normal text-xs mt-0.5 opacity-70">{r.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" disabled={success || loading}
              className="w-full font-bold py-4 rounded-xl text-base text-white disabled:opacity-60 mt-2"
              style={{ background: "linear-gradient(135deg,#10b981,#059669)", boxShadow: "0 8px 24px rgba(16,185,129,0.35)" }}>
              {loading ? "Creating account..." : success ? "Redirecting..." : "Create Account →"}
            </button>
          </form>

          <p className="text-center text-base mt-6" style={{ color: "rgba(255,255,255,0.4)" }}>
            Already have an account?{" "}
            <Link to="/login" className="font-semibold" style={{ color: "#10b981" }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
