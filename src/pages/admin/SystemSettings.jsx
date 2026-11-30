import { useState } from "react";
import { CheckCircle, Settings } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";

export default function SystemSettings() {
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({
    platformName: "CivicPulse AI",
    municipality: "Kuala Lumpur City Hall",
    timezone: "Asia/Kuala_Lumpur",
    autoRoute: true,
    scpiThreshold: 70,
    trustReviewRequired: true,
    emailNotifications: true,
    maxImageSize: 5,
  });

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const toggle = (key) => setSettings(s => ({ ...s, [key]: !s[key] }));

  return (
    <DashboardLayout>
      <div>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "#f0fdf4" }}>
            <Settings size={20} style={{ color: "#10b981" }} />
          </div>
          <div>
            <h2 className="text-xl font-black" style={{ color: "#0b1f3a" }}>System Settings</h2>
            <p className="text-sm text-slate-500">Platform configuration and preferences</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          {/* General */}
          <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
            <h3 className="text-sm font-bold mb-4" style={{ color: "#0b1f3a" }}>General Settings</h3>
            {saved && (
              <div className="flex items-center gap-2 text-sm px-4 py-2.5 rounded-xl mb-4"
                style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.25)", color: "#10b981" }}>
                <CheckCircle size={14} /> Settings saved (demo only — no backend connected)
              </div>
            )}
            <div className="space-y-4">
              {[
                { key: "platformName", label: "Platform Name", type: "text" },
                { key: "municipality", label: "Municipality Name", type: "text" },
                { key: "timezone", label: "Timezone", type: "text" },
              ].map(({ key, label, type }) => (
                <div key={key}>
                  <label className="block text-sm font-semibold mb-1.5 text-slate-700">{label}</label>
                  <input type={type} value={settings[key]} onChange={e => setSettings(s => ({ ...s, [key]: e.target.value }))}
                    className="w-full rounded-xl px-4 py-2.5 text-sm border focus:outline-none transition-all"
                    style={{ borderColor: "#e2e8f0" }}
                    onFocus={e => e.target.style.borderColor = "#10b981"}
                    onBlur={e => e.target.style.borderColor = "#e2e8f0"} />
                </div>
              ))}
            </div>
          </div>

          {/* AI Settings */}
          <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
            <h3 className="text-sm font-bold mb-1" style={{ color: "#0b1f3a" }}>AI & Automation Settings</h3>
            <p className="text-xs text-slate-400 mb-4">[DEMO] These settings have no effect in the frontend prototype</p>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1.5 text-slate-700">SCPI High-Priority Threshold</label>
                <div className="flex items-center gap-3">
                  <input type="range" min="50" max="95" value={settings.scpiThreshold}
                    onChange={e => setSettings(s => ({ ...s, scpiThreshold: Number(e.target.value) }))}
                    className="flex-1" />
                  <span className="font-black text-sm w-8 text-center" style={{ color: "#10b981" }}>{settings.scpiThreshold}</span>
                </div>
                <p className="text-xs text-slate-400 mt-1">Complaints above this score are flagged as high priority</p>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5 text-slate-700">Max Image Upload Size (MB)</label>
                <input type="number" min="1" max="20" value={settings.maxImageSize}
                  onChange={e => setSettings(s => ({ ...s, maxImageSize: Number(e.target.value) }))}
                  className="w-32 rounded-xl px-4 py-2.5 text-sm border focus:outline-none"
                  style={{ borderColor: "#e2e8f0" }} />
              </div>
              {[
                { key: "autoRoute", label: "Auto-route complaints to departments" },
                { key: "trustReviewRequired", label: "Require CivicTrust review before assignment" },
                { key: "emailNotifications", label: "Enable email notifications" },
              ].map(({ key, label }) => (
                <div key={key} className="flex items-center justify-between py-2">
                  <span className="text-sm text-slate-700">{label}</span>
                  <button type="button" onClick={() => toggle(key)}
                    className="w-11 h-6 rounded-full transition-all relative flex-shrink-0"
                    style={{ background: settings[key] ? "#10b981" : "#e2e8f0" }}>
                    <span className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all"
                      style={{ left: settings[key] ? "22px" : "2px" }} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button type="submit" className="w-full font-bold py-3 rounded-xl text-sm text-white"
            style={{ background: "linear-gradient(135deg,#10b981,#059669)", boxShadow: "0 8px 24px rgba(16,185,129,0.3)" }}>
            Save Settings
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
