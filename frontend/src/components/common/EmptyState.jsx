function EmptyState({ message = "No hay datos para mostrar." }) {
  return (
    <div className="rounded border bg-white p-6 text-center text-sm text-slate-500">
      {message}
    </div>
  );
}

export default EmptyState;
