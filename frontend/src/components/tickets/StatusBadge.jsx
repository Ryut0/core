const statusColors = {
  Abierto: "bg-blue-100 text-blue-800",
  "En proceso": "bg-amber-100 text-amber-800",
  Resuelto: "bg-emerald-100 text-emerald-800",
  Cerrado: "bg-slate-200 text-slate-700",
  Baja: "bg-slate-100 text-slate-700",
  Media: "bg-yellow-100 text-yellow-800",
  Alta: "bg-orange-100 text-orange-800",
  "Crítica": "bg-red-100 text-red-800"
};

function StatusBadge({ label }) {
  return (
    <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusColors[label] || "bg-slate-100 text-slate-700"}`}>
      {label}
    </span>
  );
}

export default StatusBadge;
