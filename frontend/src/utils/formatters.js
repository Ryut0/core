export function formatDate(value) {
  if (!value) return "-";
  const d = new Date(value);
  return d.toLocaleString("es-CO");
}
