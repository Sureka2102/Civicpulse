import { useState, useRef, useEffect } from "react";
import { Upload, X, CheckCircle } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { dashboardAPI, complaintsAPI } from "../../services/api";

export default function UploadProof() {
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [selectedComplaintId, setSelectedComplaintId] = useState("");
  const [notes, setNotes] = useState("");
  const [beforeImg, setBeforeImg] = useState(null);
  const [afterImg, setAfterImg] = useState(null);
  const [beforePreview, setBeforePreview] = useState(null);
  const [afterPreview, setAfterPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const beforeRef = useRef();
  const afterRef = useRef();

  useEffect(() => {
    dashboardAPI.worker()
      .then(r => setTasks(r.data.tasks || []))
      .catch(() => {})
      .finally(() => setLoadingTasks(false));
  }, []);

  const handleImg = (type, file) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    if (type === "before") { setBeforeImg(file); setBeforePreview(url); }
    else { setAfterImg(file); setAfterPreview(url); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedComplaintId || !notes.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("resolution_notes", notes);
      if (beforeImg) fd.append("before_image", beforeImg);
      if (afterImg) fd.append("after_image", afterImg);
      await complaintsAPI.uploadEvidence(selectedComplaintId, fd);
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to upload evidence. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setSubmitted(false);
    setSelectedComplaintId("");
    setNotes("");
    setBeforeImg(null);
    setAfterImg(null);
    setBeforePreview(null);
    setAfterPreview(null);
    setError("");
  };

  const activeTasks = tasks.filter(t => ["Pending", "Accepted", "In Progress"].includes(t.assignment_status));

  if (submitted) return (
    <DashboardLayout>
      <div className="mt-16 text-center">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
          style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>
          <CheckCircle size={32} className="text-white" />
        </div>
        <h2 className="text-2xl font-black mb-2" style={{ color: "#0b1f3a" }}>Proof Submitted!</h2>
        <p className="text-slate-500 text-sm mb-6">Resolution evidence has been uploaded successfully.</p>
        <button onClick={reset}
          className="px-6 py-2.5 rounded-xl text-sm font-bold text-white"
          style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>
          Upload Another
        </button>
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout>
      <div>
        <div className="mb-6">
          <h2 className="text-xl font-black" style={{ color: "#0b1f3a" }}>Upload Resolution Proof</h2>
          <p className="text-sm text-slate-500 mt-0.5">Submit before/after images and resolution notes</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
            <h3 className="text-sm font-bold mb-4" style={{ color: "#0b1f3a" }}>Select Task</h3>
            {loadingTasks ? (
              <p className="text-sm text-slate-400">Loading tasks...</p>
            ) : (
              <select value={selectedComplaintId} onChange={e => setSelectedComplaintId(e.target.value)} required
                className="w-full rounded-xl px-4 py-2.5 text-sm border focus:outline-none bg-white"
                style={{ borderColor: "#e2e8f0" }}
                onFocus={e => e.target.style.borderColor = "#3b82f6"}
                onBlur={e => e.target.style.borderColor = "#e2e8f0"}>
                <option value="">Select a task...</option>
                {activeTasks.map(t => (
                  <option key={t.id} value={t.complaint_id}>
                    Assignment #{t.id} — Complaint #{t.complaint_id} ({t.assignment_status})
                  </option>
                ))}
              </select>
            )}
            {!loadingTasks && activeTasks.length === 0 && (
              <p className="text-xs text-slate-400 mt-2">No active tasks found. Accept a task from Assigned Tasks first.</p>
            )}
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
            <h3 className="text-sm font-bold mb-4" style={{ color: "#0b1f3a" }}>Before / After Images</h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Before", preview: beforePreview, ref: beforeRef, setter: (f) => handleImg("before", f), clear: () => { setBeforeImg(null); setBeforePreview(null); } },
                { label: "After", preview: afterPreview, ref: afterRef, setter: (f) => handleImg("after", f), clear: () => { setAfterImg(null); setAfterPreview(null); } },
              ].map(({ label, preview, ref, setter, clear }) => (
                <div key={label}>
                  <p className="text-xs font-semibold text-slate-600 mb-2">{label} Image</p>
                  {preview ? (
                    <div className="relative">
                      <img src={preview} alt={label} className="w-full h-32 object-cover rounded-xl" />
                      <button type="button" onClick={clear}
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full flex items-center justify-center text-white"
                        style={{ background: "rgba(0,0,0,0.6)" }}>
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <div onClick={() => ref.current.click()}
                      className="border-2 border-dashed rounded-xl p-6 text-center cursor-pointer hover:border-blue-400 transition-colors"
                      style={{ borderColor: "#e2e8f0" }}>
                      <Upload size={20} className="mx-auto mb-1 text-slate-400" />
                      <p className="text-xs text-slate-400">Upload {label}</p>
                    </div>
                  )}
                  <input ref={ref} type="file" accept="image/*" className="hidden"
                    onChange={e => setter(e.target.files[0])} />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
            <h3 className="text-sm font-bold mb-4" style={{ color: "#0b1f3a" }}>Resolution Notes *</h3>
            <textarea rows={4} required
              placeholder="Describe what was done to resolve the issue..."
              value={notes} onChange={e => setNotes(e.target.value)}
              className="w-full rounded-xl px-4 py-2.5 text-sm border focus:outline-none resize-none"
              style={{ borderColor: "#e2e8f0" }}
              onFocus={e => e.target.style.borderColor = "#3b82f6"}
              onBlur={e => e.target.style.borderColor = "#e2e8f0"} />
          </div>

          {error && (
            <div className="text-sm px-4 py-3 rounded-xl"
              style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#ef4444" }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={submitting || !selectedComplaintId || !notes.trim()}
            className="w-full font-bold py-3 rounded-xl text-sm text-white disabled:opacity-60"
            style={{ background: "linear-gradient(135deg,#3b82f6,#2563eb)", boxShadow: "0 8px 24px rgba(59,130,246,0.3)" }}>
            {submitting ? "Uploading..." : "Submit Resolution Proof"}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
