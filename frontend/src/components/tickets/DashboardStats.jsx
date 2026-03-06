function DashboardStats({ summary = {} }) {
  const cards = [
    { label: "Total", value: summary.total || 0 },
    { label: "Abiertos", value: summary.abiertos || 0 },
    { label: "En proceso", value: summary.en_proceso || 0 },
    { label: "Resueltos", value: summary.resueltos || 0 },
    { label: "Críticos", value: summary.criticos || 0 }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
      {cards.map((card) => (
        <div key={card.label} className="rounded border bg-white p-4">
          <div className="text-sm text-slate-500">{card.label}</div>
          <div className="mt-1 text-2xl font-semibold text-slate-800">{card.value}</div>
        </div>
      ))}
    </div>
  );
}

export default DashboardStats;
