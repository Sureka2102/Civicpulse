import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, MapPin, X, CheckCircle, AlertCircle } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { complaintsAPI, departmentsAPI } from "../../services/api";

const CATEGORIES = ["Roads", "Drainage", "Garbage", "Water Supply", "Streetlights", "Public Health", "Other"];

export default function SubmitComplaint() {
  const navigate = useNavigate();
  const fileRef = useRef();
  const [form, setForm] = useState({ title: "", description: "", category: "", location: "", lat: "", lng: "" });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [newId, setNewId] = useState(null);
  const [locating, setLocating] = useState(false);
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    departmentsAPI.list().then(r => setDepartments(r.data)).catch(() => {});
  }, []);

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: "" })); };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setErrors(e => ({ ...e, image: "Image must be under 5MB" })); return; }
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
    setErrors(e => ({ ...e, image: "" }));
  };

  const captureLocation = () => {
    if (!navigator.geolocation) { setErrors(e => ({ ...e, location: "Geolocation not supported" })); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      pos => { setForm(f => ({ ...f, lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) })); setLocating(false); },
      () => { setForm(f => ({ ...f, lat: "3.1390", lng: "101.6869" })); setLocating(false); }
    );
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.description.trim() || form.description.length < 20) e.description = "Description must be at least 20 characters";
    if (!form.category) e.category = "Please select a category";
    if (!form.location.trim()) e.location = "Location is required";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      const payload = {
        complaint_title: form.title,
        description: form.description,
        category: form.category,
        location_address: form.location,
        latitude: form.lat ? parseFloat(form.lat) : null,
        longitude: form.lng ? parseFloat(form.lng) : null,
      };
      const { data } = await complaintsAPI.submit(payload);
      if (image) {
        const fd = new FormData();
        fd.append("file", image);
        await complaintsAPI.uploadImage(data.id, fd).catch(() => {});
      }
      setNewId(data.id);
      setSubmitted(true);
    } catch (err) {
      setErrors({ submit: err.response?.data?.detail || "Submission failed. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <DashboardLayout>
        <div className="mt-16 text-center">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
            style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>
            <CheckCircle size={32} className="text-white" />
          </div>
          <h2 className="text-2xl font-black mb-2" style={{ color: "#0b1f3a" }}>Complaint Submitted!</h2>
          <p className="text-slate-500 text-sm mb-2">Your complaint #{newId} has been received and logged.</p>
          <div className="rounded-2xl p-4 mb-6 text-left inline-block" style={{ background: "#f0fdf4", border: "1px solid #bbf7d0" }}>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2">What happens next</p>
            <ul className="space-y-1.5 text-xs text-emerald-800">
              <li>• CivicTrust assessment has been performed</li>
              <li>• SCPI priority score has been calculated</li>
              <li>• Complaint will be routed to the appropriate department</li>
            </ul>
          </div>
          <div className="flex gap-3 justify-center">
            <button onClick={() => navigate("/citizen/complaints")}
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-white"
              style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>
              View My Complaints
            </button>
            <button onClick={() => { setSubmitted(false); setForm({ title:"",description:"",category:"",location:"",lat:"",lng:"" }); setImage(null); setImagePreview(null); setNewId(null); }}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold border"
              style={{ borderColor: "#e2e8f0", color: "#64748b" }}>
              Submit Another
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div>
        <div className="mb-6">
          <h2 className="text-xl font-black" style={{ color: "#0b1f3a" }}>Submit a Complaint</h2>
          <p className="text-sm text-slate-500 mt-0.5">Report a civic issue in your area</p>
        </div>

        {errors.submit && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl mb-4 text-sm"
            style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#ef4444" }}>
            <AlertCircle size={15} /> {errors.submit}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
            <h3 className="text-sm font-bold mb-4" style={{ color: "#0b1f3a" }}>Complaint Details</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1.5 text-slate-700">Complaint Title *</label>
                <input type="text" placeholder="Brief title of the issue" value={form.title} onChange={e => set("title", e.target.value)}
                  className="w-full rounded-xl px-4 py-2.5 text-sm border focus:outline-none transition-all"
                  style={{ borderColor: errors.title ? "#ef4444" : "#e2e8f0" }}
                  onFocus={e => e.target.style.borderColor = "#10b981"}
                  onBlur={e => e.target.style.borderColor = errors.title ? "#ef4444" : "#e2e8f0"} />
                {errors.title && <p className="text-xs mt-1 text-red-500 flex items-center gap-1"><AlertCircle size={11} />{errors.title}</p>}
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5 text-slate-700">Description *</label>
                <textarea rows={4} placeholder="Describe the issue in detail (min. 20 characters)..." value={form.description} onChange={e => set("description", e.target.value)}
                  className="w-full rounded-xl px-4 py-2.5 text-sm border focus:outline-none transition-all resize-none"
                  style={{ borderColor: errors.description ? "#ef4444" : "#e2e8f0" }}
                  onFocus={e => e.target.style.borderColor = "#10b981"}
                  onBlur={e => e.target.style.borderColor = errors.description ? "#ef4444" : "#e2e8f0"} />
                <div className="flex items-center justify-between mt-1">
                  {errors.description ? <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle size={11} />{errors.description}</p> : <span />}
                  <span className="text-xs text-slate-400">{form.description.length} chars</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5 text-slate-700">Category *</label>
                <select value={form.category} onChange={e => set("category", e.target.value)}
                  className="w-full rounded-xl px-4 py-2.5 text-sm border focus:outline-none transition-all bg-white"
                  style={{ borderColor: errors.category ? "#ef4444" : "#e2e8f0" }}>
                  <option value="">Select a category</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                {errors.category && <p className="text-xs mt-1 text-red-500 flex items-center gap-1"><AlertCircle size={11} />{errors.category}</p>}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
            <h3 className="text-sm font-bold mb-4" style={{ color: "#0b1f3a" }}>Upload Image (Optional)</h3>
            {imagePreview ? (
              <div className="relative">
                <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover rounded-xl" />
                <button type="button" onClick={() => { setImage(null); setImagePreview(null); }}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center text-white"
                  style={{ background: "rgba(0,0,0,0.6)" }}>
                  <X size={14} />
                </button>
                <p className="text-xs text-slate-500 mt-2">{image?.name} ({(image?.size / 1024).toFixed(0)} KB)</p>
              </div>
            ) : (
              <div onClick={() => fileRef.current.click()}
                className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors hover:border-teal-400"
                style={{ borderColor: "#e2e8f0" }}>
                <Upload size={28} className="mx-auto mb-2 text-slate-400" />
                <p className="text-sm font-semibold text-slate-600">Click to upload image</p>
                <p className="text-xs text-slate-400 mt-1">PNG, JPG up to 5MB</p>
              </div>
            )}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImage} />
            {errors.image && <p className="text-xs mt-1 text-red-500">{errors.image}</p>}
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm" style={{ border: "1px solid #e8edf2" }}>
            <h3 className="text-sm font-bold mb-4" style={{ color: "#0b1f3a" }}>Location</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold mb-1.5 text-slate-700">Location Description *</label>
                <input type="text" placeholder="e.g. Jalan Ampang near traffic light" value={form.location} onChange={e => set("location", e.target.value)}
                  className="w-full rounded-xl px-4 py-2.5 text-sm border focus:outline-none transition-all"
                  style={{ borderColor: errors.location ? "#ef4444" : "#e2e8f0" }}
                  onFocus={e => e.target.style.borderColor = "#10b981"}
                  onBlur={e => e.target.style.borderColor = errors.location ? "#ef4444" : "#e2e8f0"} />
                {errors.location && <p className="text-xs mt-1 text-red-500 flex items-center gap-1"><AlertCircle size={11} />{errors.location}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1.5 text-slate-600">Latitude</label>
                  <input type="text" placeholder="3.1390" value={form.lat} onChange={e => set("lat", e.target.value)}
                    className="w-full rounded-xl px-3 py-2 text-sm border focus:outline-none" style={{ borderColor: "#e2e8f0" }} />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5 text-slate-600">Longitude</label>
                  <input type="text" placeholder="101.6869" value={form.lng} onChange={e => set("lng", e.target.value)}
                    className="w-full rounded-xl px-3 py-2 text-sm border focus:outline-none" style={{ borderColor: "#e2e8f0" }} />
                </div>
              </div>
              <button type="button" onClick={captureLocation} disabled={locating}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
                style={{ background: "#f0fdf4", color: "#15803d", border: "1px solid #bbf7d0" }}>
                <MapPin size={15} />
                {locating ? "Detecting location..." : "Use My Current Location"}
              </button>
              {form.lat && form.lng && (
                <p className="text-xs text-slate-500">
                  Coordinates: <span className="font-mono font-semibold">{form.lat}, {form.lng}</span>
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-3">
            <button type="submit" disabled={submitting}
              className="flex-1 font-bold py-3 rounded-xl text-sm text-white disabled:opacity-60"
              style={{ background: "linear-gradient(135deg,#10b981,#059669)", boxShadow: "0 8px 24px rgba(16,185,129,0.3)" }}>
              {submitting ? "Submitting..." : "Submit Complaint"}
            </button>
            <button type="button" onClick={() => navigate("/citizen/dashboard")}
              className="px-6 py-3 rounded-xl text-sm font-semibold border"
              style={{ borderColor: "#e2e8f0", color: "#64748b" }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
