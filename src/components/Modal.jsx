import { X } from "lucide-react";

export function Modal({ open, onClose, title, children, width = "max-w-lg" }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.5)" }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${width} max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "#f1f5f9" }}>
          <h3 className="font-bold text-base" style={{ color: "#0b1f3a" }}>{title}</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100 transition-colors">
            <X size={16} className="text-slate-500" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmationDialog({ open, onClose, onConfirm, title, message, confirmLabel = "Confirm", danger = false }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.5)" }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <h3 className="font-bold text-base mb-2" style={{ color: "#0b1f3a" }}>{title}</h3>
        <p className="text-sm text-slate-500 mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-sm font-semibold border hover:bg-slate-50 transition-colors" style={{ borderColor: "#e2e8f0", color: "#64748b" }}>
            Cancel
          </button>
          <button onClick={() => { onConfirm(); onClose(); }}
            className="px-4 py-2 rounded-xl text-sm font-bold text-white transition-colors"
            style={{ background: danger ? "#ef4444" : "linear-gradient(135deg,#10b981,#059669)" }}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
