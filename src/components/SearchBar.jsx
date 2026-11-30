import { Search } from "lucide-react";

export default function SearchBar({ value, onChange, placeholder = "Search..." }) {
  return (
    <div className="relative">
      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="pl-9 pr-4 py-2 text-sm rounded-xl border focus:outline-none focus:border-teal-400 transition-colors w-full"
        style={{ background: "#f8fafc", borderColor: "#e2e8f0", color: "#1a2332" }}
      />
    </div>
  );
}
