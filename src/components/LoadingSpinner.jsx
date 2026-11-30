import { FileX } from "lucide-react";

export function LoadingSpinner({ text = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: "#10b981", borderTopColor: "transparent" }} />
      <p className="text-sm text-slate-400">{text}</p>
    </div>
  );
}

export function EmptyState({ title = "No data found", description = "", action, actionLabel }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: "#f1f5f9" }}>
        <FileX size={24} className="text-slate-400" />
      </div>
      <p className="font-bold text-slate-600">{title}</p>
      {description && <p className="text-sm text-slate-400 max-w-xs">{description}</p>}
      {action && (
        <button onClick={action} className="mt-2 px-4 py-2 rounded-xl text-sm font-bold text-white"
          style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
