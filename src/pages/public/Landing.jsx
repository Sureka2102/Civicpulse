import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Brain, ShieldCheck, BarChart3, Copy, Building2, Map, CheckCircle, FileText,
  ArrowRight, ChevronRight, Menu, X, Users, Clock, TrendingUp
} from "lucide-react";

const FEATURES = [
  { icon: Brain, title: "AI Complaint Classification", desc: "Automatically categorizes and assesses severity of complaints using natural language processing.", color: "#10b981" },
  { icon: ShieldCheck, title: "CivicTrust Assessment", desc: "Multi-signal verifiability scoring that evaluates text, image, GPS, and timestamp consistency.", color: "#3b82f6" },
  { icon: BarChart3, title: "Smart Civic Priority Index", desc: "6-factor SCPI scoring engine that ranks complaints by urgency, impact, and public safety.", color: "#8b5cf6" },
  { icon: Copy, title: "Duplicate Detection", desc: "Identifies and clusters similar complaints to prevent redundant resource allocation.", color: "#f59e0b" },
  { icon: Building2, title: "Department Routing", desc: "Intelligently routes verified complaints to the appropriate municipal department.", color: "#ef4444" },
  { icon: Map, title: "GIS-Based Monitoring", desc: "Real-time geographic visualization of complaint hotspots across the municipality.", color: "#06b6d4" },
  { icon: CheckCircle, title: "Resolution Tracking", desc: "End-to-end complaint lifecycle tracking with field worker task management.", color: "#10b981" },
  { icon: FileText, title: "Audit Transparency", desc: "Complete audit trail of all actions, decisions, and AI assessments for accountability.", color: "#64748b" },
];

const WORKFLOW = [
  { step: "01", title: "Citizen Reports Issue", desc: "Submit complaint with description, photo, and location." },
  { step: "02", title: "AI Analysis", desc: "Automatic classification, severity assessment, and duplicate detection." },
  { step: "03", title: "CivicTrust Assessment", desc: "Multi-signal verifiability scoring of the complaint." },
  { step: "04", title: "SCPI Prioritization", desc: "6-factor priority index ranks complaint in the queue." },
  { step: "05", title: "Department Assignment", desc: "Routed to the appropriate municipal department." },
  { step: "06", title: "Issue Resolution", desc: "Field workers resolve and document the issue." },
];

const STATS = [
  { icon: FileText, value: "2,400+", label: "Complaints Processed", color: "#10b981" },
  { icon: Clock, value: "48h", label: "Avg. Resolution Time", color: "#3b82f6" },
  { icon: TrendingUp, value: "87%", label: "Resolution Rate", color: "#8b5cf6" },
  { icon: Users, value: "12,000+", label: "Citizens Served", color: "#f59e0b" },
];

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen" style={{ background: "#f8fafc", color: "#1a2332" }}>
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b" style={{ borderColor: "#e2e8f0" }}>
        <div className="w-full px-6 lg:px-10">
          <div className="flex items-center justify-between h-18 py-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white text-sm shadow-md"
                style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>CP</div>
              <div>
                <span className="font-black text-lg" style={{ color: "#0b1f3a" }}>CivicPulse AI</span>
                <p className="text-xs font-bold tracking-widest uppercase leading-none" style={{ color: "#10b981" }}>Municipal Intelligence</p>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-8">
              {["Home","About","Features","How It Works"].map(item => (
                <a key={item} href={`#${item.toLowerCase().replace(/ /g,"-")}`}
                  className="text-base font-medium text-slate-500 hover:text-slate-900 transition-colors">{item}</a>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-3">
              <Link to="/login" className="text-base font-semibold px-5 py-2.5 rounded-xl border transition-colors hover:bg-slate-50"
                style={{ borderColor: "#e2e8f0", color: "#0b1f3a" }}>Login</Link>
              <Link to="/register" className="text-base font-bold px-5 py-2.5 rounded-xl text-white"
                style={{ background: "linear-gradient(135deg,#10b981,#059669)", boxShadow: "0 4px 12px rgba(16,185,129,0.3)" }}>
                Get Started
              </Link>
            </div>

            <button className="md:hidden p-2 rounded-lg hover:bg-slate-100" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t px-6 py-4 space-y-3 bg-white" style={{ borderColor: "#e2e8f0" }}>
            {["Home","About","Features","How It Works"].map(item => (
              <a key={item} href={`#${item.toLowerCase().replace(/ /g,"-")}`}
                className="block py-2 text-base font-medium text-slate-600" onClick={() => setMenuOpen(false)}>{item}</a>
            ))}
            <div className="flex gap-3 pt-2">
              <Link to="/login" className="flex-1 text-center text-base font-semibold py-2.5 rounded-xl border" style={{ borderColor: "#e2e8f0" }}>Login</Link>
              <Link to="/register" className="flex-1 text-center text-base font-bold py-2.5 rounded-xl text-white" style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>Get Started</Link>
            </div>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section id="home" className="relative overflow-hidden" style={{ background: "linear-gradient(135deg,#0b1f3a 0%,#0d2d1e 100%)" }}>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full opacity-10" style={{ background: "radial-gradient(circle,#10b981,transparent)" }} />
          <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full opacity-10" style={{ background: "radial-gradient(circle,#3b82f6,transparent)" }} />
        </div>

        <div className="w-full px-6 lg:px-10 py-24 lg:py-32 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mb-8"
                style={{ background: "rgba(16,185,129,0.15)", color: "#10b981", border: "1px solid rgba(16,185,129,0.3)" }}>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                AI-Powered Municipal Platform
              </div>
              <h1 className="text-5xl lg:text-6xl font-black text-white leading-tight mb-6">
                Smarter Cities.<br />
                <span style={{ color: "#10b981" }}>Faster Solutions.</span><br />
                Trusted Complaints.
              </h1>
              <p className="text-lg leading-relaxed mb-10" style={{ color: "rgba(255,255,255,0.65)" }}>
                An intelligent civic complaint management platform that helps municipalities understand, prioritize, verify and resolve public issues.
              </p>
              <div className="flex flex-wrap gap-4">
                <button onClick={() => navigate("/register")}
                  className="flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-white text-base"
                  style={{ background: "linear-gradient(135deg,#10b981,#059669)", boxShadow: "0 8px 24px rgba(16,185,129,0.4)" }}>
                  Report an Issue <ArrowRight size={18} />
                </button>
                <button onClick={() => navigate("/login")}
                  className="flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-base"
                  style={{ background: "rgba(255,255,255,0.08)", color: "#fff", border: "1px solid rgba(255,255,255,0.15)" }}>
                  Explore Platform <ChevronRight size={18} />
                </button>
              </div>
            </div>

            {/* Dashboard preview */}
            <div className="hidden lg:block">
              <div className="rounded-2xl p-6 shadow-2xl" style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(10px)" }}>
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-3.5 h-3.5 rounded-full bg-red-400" />
                  <div className="w-3.5 h-3.5 rounded-full bg-yellow-400" />
                  <div className="w-3.5 h-3.5 rounded-full bg-green-400" />
                  <span className="ml-3 text-sm font-mono text-white/40">CivicPulse AI Dashboard</span>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-5">
                  {[
                    { label: "Total Complaints", value: "2,847", color: "#10b981" },
                    { label: "High Priority", value: "142", color: "#ef4444" },
                    { label: "Resolved Today", value: "38", color: "#3b82f6" },
                    { label: "Avg SCPI Score", value: "67.4", color: "#f59e0b" },
                  ].map(s => (
                    <div key={s.label} className="rounded-xl p-4" style={{ background: "rgba(255,255,255,0.07)" }}>
                      <p className="text-2xl font-black" style={{ color: s.color }}>{s.value}</p>
                      <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.45)" }}>{s.label}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl p-4 space-y-3" style={{ background: "rgba(255,255,255,0.04)" }}>
                  {[
                    { id: "CP-2024-001", cat: "Roads", score: 78, status: "In Progress" },
                    { id: "CP-2024-002", cat: "Drainage", score: 91, status: "Submitted" },
                    { id: "CP-2024-003", cat: "Garbage", score: 55, status: "Resolved" },
                  ].map(c => (
                    <div key={c.id} className="flex items-center justify-between text-sm">
                      <span className="font-mono font-bold" style={{ color: "#10b981" }}>{c.id}</span>
                      <span style={{ color: "rgba(255,255,255,0.5)" }}>{c.cat}</span>
                      <span className="font-black" style={{ color: c.score >= 80 ? "#ef4444" : c.score >= 60 ? "#f97316" : "#eab308" }}>{c.score}</span>
                      <span className="px-3 py-1 rounded-full text-xs font-bold"
                        style={{ background: c.status === "Resolved" ? "rgba(16,185,129,0.2)" : "rgba(255,255,255,0.08)", color: c.status === "Resolved" ? "#10b981" : "rgba(255,255,255,0.6)" }}>
                        {c.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-white border-b" style={{ borderColor: "#e2e8f0" }}>
        <div className="w-full px-6 lg:px-10">
          <p className="text-center text-sm font-bold uppercase tracking-widest text-slate-400 mb-10">Platform Statistics — Demonstration Data Only</p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {STATS.map(({ icon: Icon, value, label, color }) => (
              <div key={label} className="text-center">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: color + "15" }}>
                  <Icon size={26} style={{ color }} />
                </div>
                <p className="text-4xl font-black" style={{ color }}>{value}</p>
                <p className="text-base text-slate-500 mt-2">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-24" style={{ background: "#f8fafc" }}>
        <div className="w-full px-6 lg:px-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mb-6"
                style={{ background: "#eff6ff", color: "#1d4ed8", border: "1px solid #bfdbfe" }}>
                About CivicPulse AI
              </div>
              <h2 className="text-4xl font-black mb-6" style={{ color: "#0b1f3a" }}>
                AI-Driven Civic Intelligence for Modern Municipalities
              </h2>
              <p className="text-base text-slate-600 leading-relaxed mb-5">
                CivicPulse AI is an AI-driven civic complaint management and decision-support platform designed to transform how municipalities receive, assess, prioritize, and resolve public complaints.
              </p>
              <p className="text-base text-slate-600 leading-relaxed mb-8">
                By combining natural language processing, computer vision signals, geospatial analysis, and a multi-factor Smart Civic Priority Index (SCPI), CivicPulse AI enables municipal officers to make faster, fairer, and more transparent decisions.
              </p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { title: "CivicTrust Framework", desc: "Multi-signal complaint verifiability assessment" },
                  { title: "SCPI Engine", desc: "6-factor smart priority scoring system" },
                  { title: "Department Routing", desc: "Intelligent complaint-to-department matching" },
                  { title: "Audit Trail", desc: "Full transparency and accountability logs" },
                ].map(f => (
                  <div key={f.title} className="rounded-xl p-5" style={{ background: "#fff", border: "1px solid #e2e8f0" }}>
                    <p className="font-bold text-base mb-1" style={{ color: "#0b1f3a" }}>{f.title}</p>
                    <p className="text-sm text-slate-500">{f.desc}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl p-10" style={{ background: "linear-gradient(135deg,#0b1f3a,#0d3320)" }}>
              <div className="space-y-5">
                {[
                  { label: "AI Classification Accuracy", value: 94, color: "#10b981" },
                  { label: "CivicTrust Precision", value: 89, color: "#3b82f6" },
                  { label: "SCPI Correlation", value: 91, color: "#8b5cf6" },
                  { label: "Routing Accuracy", value: 96, color: "#f59e0b" },
                ].map(m => (
                  <div key={m.label}>
                    <div className="flex justify-between text-sm mb-2">
                      <span style={{ color: "rgba(255,255,255,0.65)" }}>{m.label}</span>
                      <span className="font-bold text-white">{m.value}%</span>
                    </div>
                    <div className="w-full rounded-full h-2.5" style={{ background: "rgba(255,255,255,0.1)" }}>
                      <div className="h-2.5 rounded-full" style={{ width: `${m.value}%`, background: m.color }} />
                    </div>
                  </div>
                ))}
                <p className="text-xs text-center mt-4" style={{ color: "rgba(255,255,255,0.3)" }}>
                  * Demonstration metrics — not from trained models
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 bg-white">
        <div className="w-full px-6 lg:px-10">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mb-5"
              style={{ background: "#f0fdf4", color: "#15803d", border: "1px solid #bbf7d0" }}>
              Platform Features
            </div>
            <h2 className="text-4xl font-black" style={{ color: "#0b1f3a" }}>Everything a Smart City Needs</h2>
            <p className="text-base text-slate-500 mt-4 max-w-xl mx-auto">A complete suite of AI-powered tools for modern municipal complaint management.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="rounded-2xl p-6 hover:shadow-md transition-shadow" style={{ border: "1px solid #e2e8f0", background: "#fafafa" }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5" style={{ background: color + "15" }}>
                  <Icon size={24} style={{ color }} />
                </div>
                <h3 className="font-bold text-base mb-2" style={{ color: "#0b1f3a" }}>{title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24" style={{ background: "#f8fafc" }}>
        <div className="w-full px-6 lg:px-10">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mb-5"
              style={{ background: "#faf5ff", color: "#7c3aed", border: "1px solid #ddd6fe" }}>
              Workflow
            </div>
            <h2 className="text-4xl font-black mb-4" style={{ color: "#0b1f3a" }}>How CivicPulse AI Works</h2>
            <p className="text-base text-slate-500 max-w-xl mx-auto">From complaint submission to resolution — every step powered by AI and transparent to all stakeholders.</p>
          </div>

          {/* Timeline connector row */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {WORKFLOW.map(({ step, title, desc }, i) => {
              const colors = ["#10b981","#3b82f6","#8b5cf6","#f59e0b","#ef4444","#06b6d4"];
              const color = colors[i % colors.length];
              return (
                <div key={step} className="relative bg-white rounded-2xl p-8 shadow-sm hover:shadow-lg transition-shadow" style={{ border: "1px solid #e2e8f0" }}>
                  {/* Step badge */}
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center font-black text-white text-lg flex-shrink-0"
                      style={{ background: `linear-gradient(135deg,${color},${color}cc)`, boxShadow: `0 8px 20px ${color}40` }}>
                      {step}
                    </div>
                    <div className="h-0.5 flex-1 rounded-full" style={{ background: `linear-gradient(90deg,${color}40,transparent)` }} />
                  </div>
                  <h3 className="font-black text-lg mb-3" style={{ color: "#0b1f3a" }}>{title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
                  {/* Bottom accent */}
                  <div className="mt-6 h-1 rounded-full" style={{ background: `linear-gradient(90deg,${color},${color}40)` }} />
                </div>
              );
            })}
          </div>

          {/* Bottom CTA hint */}
          <div className="mt-14 rounded-2xl p-8 text-center" style={{ background: "linear-gradient(135deg,#0b1f3a,#0d3320)" }}>
            <p className="text-white font-black text-2xl mb-2">End-to-End Civic Intelligence</p>
            <p className="text-base mb-6" style={{ color: "rgba(255,255,255,0.55)" }}>Every complaint is tracked, verified, prioritized, and resolved — with full transparency.</p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/register" className="flex items-center gap-2 px-7 py-3.5 rounded-xl font-bold text-white text-base"
                style={{ background: "linear-gradient(135deg,#10b981,#059669)", boxShadow: "0 8px 24px rgba(16,185,129,0.4)" }}>
                Get Started <ArrowRight size={18} />
              </Link>
              <Link to="/login" className="flex items-center gap-2 px-7 py-3.5 rounded-xl font-bold text-base"
                style={{ background: "rgba(255,255,255,0.08)", color: "#fff", border: "1px solid rgba(255,255,255,0.15)" }}>
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20" style={{ background: "linear-gradient(135deg,#0b1f3a,#0d3320)" }}>
        <div className="w-full px-6 lg:px-10 text-center">
          <h2 className="text-4xl font-black text-white mb-5">Ready to Transform Your Municipality?</h2>
          <p className="text-base mb-10" style={{ color: "rgba(255,255,255,0.55)" }}>
            Join the CivicPulse AI platform and experience AI-powered civic complaint management.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/register" className="flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-white text-base"
              style={{ background: "linear-gradient(135deg,#10b981,#059669)", boxShadow: "0 8px 24px rgba(16,185,129,0.4)" }}>
              Get Started Free <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-base"
              style={{ background: "rgba(255,255,255,0.08)", color: "#fff", border: "1px solid rgba(255,255,255,0.15)" }}>
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t py-14" style={{ borderColor: "#e2e8f0" }}>
        <div className="w-full px-6 lg:px-10">
          <div className="grid sm:grid-cols-4 gap-10 mb-10">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center font-black text-white text-sm"
                  style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>CP</div>
                <span className="font-black text-base" style={{ color: "#0b1f3a" }}>CivicPulse AI</span>
              </div>
              <p className="text-sm text-slate-500 leading-relaxed">AI-driven smart civic priority index and trust framework for municipal complaint management.</p>
            </div>
            {[
              { title: "Platform", links: ["About","Features","How It Works"] },
              { title: "Account", links: ["Login","Register","Contact"] },
              { title: "Legal", links: ["Privacy Policy","Terms of Use","Accessibility"] },
            ].map(col => (
              <div key={col.title}>
                <p className="font-bold text-sm uppercase tracking-wider text-slate-400 mb-4">{col.title}</p>
                <ul className="space-y-3">
                  {col.links.map(l => (
                    <li key={l}><a href="#" className="text-sm text-slate-500 hover:text-slate-800 transition-colors">{l}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t pt-6 flex flex-col sm:flex-row items-center justify-between gap-2" style={{ borderColor: "#e2e8f0" }}>
            <p className="text-sm text-slate-400">© 2024 CivicPulse AI. All rights reserved.</p>
            <p className="text-sm text-slate-400">Frontend Prototype — Phase 1 Development</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
