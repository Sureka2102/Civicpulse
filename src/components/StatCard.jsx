export default function StatCard({ label, value, icon: Icon, color = "#10b981", bg = "#f0fdf4", border = "#bbf7d0" }) {
  return (
    <div className="rounded-2xl p-6" style={{ background: bg, border: `1px solid ${border}` }}>
      <div className="flex items-center justify-between mb-4">
        {Icon && (
          <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: color + "20" }}>
            <Icon size={22} style={{ color }} />
          </div>
        )}
        <span className="w-2.5 h-2.5 rounded-full animate-pulse ml-auto" style={{ background: color }} />
      </div>
      <p className="text-3xl font-black" style={{ color }}>{value}</p>
      <p className="text-sm mt-1.5 font-medium text-slate-500">{label}</p>
    </div>
  );
}
