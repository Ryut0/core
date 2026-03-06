function LoadingBlock({ message = "Cargando..." }) {
  return (
    <div className="rounded border bg-white p-6 text-sm text-slate-600">
      {message}
    </div>
  );
}

export default LoadingBlock;
