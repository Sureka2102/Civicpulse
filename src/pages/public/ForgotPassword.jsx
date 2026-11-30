import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, CheckCircle, ArrowLeft } from "lucide-react";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "#0b1f3a" }}>
      <div className="w-full max-w-md">
        <Link to="/login" className="inline-flex items-center gap-2 text-sm font-semibold mb-8 transition-colors"
          style={{ color: "rgba(255,255,255,0.5)" }}
          onMouseEnter={e => e.currentTarget.style.color = "#fff"}
          onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.5)"}>
          <ArrowLeft size={16} /> Back to Login
        </Link>

        <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-6"
          style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>
          <span className="font-black text-white text-lg">CP</span>
        </div>

        <h2 className="text-2xl font-black text-white mb-1">Reset Password</h2>
        <p className="text-sm mb-7" style={{ color: "rgba(255,255,255,0.4)" }}>
          Enter your email address and we'll send you a reset link.
        </p>

        {submitted ? (
          <div className="rounded-2xl p-6 text-center" style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.25)" }}>
            <CheckCircle size={40} className="mx-auto mb-3" style={{ color: "#10b981" }} />
            <p className="font-bold text-white mb-2">Check your email</p>
            <p className="text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
              If an account exists for <span className="font-semibold text-white">{email}</span>, a password reset link has been sent.
            </p>
            <p className="text-xs mt-4" style={{ color: "rgba(255,255,255,0.3)" }}>
              Note: This is a frontend prototype. No actual email is sent.
            </p>
            <Link to="/login" className="inline-block mt-5 text-sm font-bold" style={{ color: "#10b981" }}>
              Return to Login →
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 text-sm px-4 py-3 rounded-xl"
                style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", color: "#f87171" }}>
                <AlertCircle size={15} /> {error}
              </div>
            )}
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: "rgba(255,255,255,0.7)" }}>Email Address</label>
              <input type="email" required placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)}
                className="w-full rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none transition-all"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
                onFocus={e => e.target.style.borderColor = "#10b981"}
                onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"} />
            </div>
            <button type="submit"
              className="w-full font-bold py-3 rounded-xl text-sm text-white"
              style={{ background: "linear-gradient(135deg,#10b981,#059669)", boxShadow: "0 8px 24px rgba(16,185,129,0.35)" }}>
              Send Reset Link
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
