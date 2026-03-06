import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge";
import { formatDate } from "../../utils/formatters";

function TicketList({ tickets }) {
  return (
    <div className="overflow-hidden rounded border bg-white">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-100 text-left text-slate-700">
          <tr>
            <th className="px-4 py-3">Código</th>
            <th className="px-4 py-3">Título</th>
            <th className="px-4 py-3">Estado</th>
            <th className="px-4 py-3">Prioridad</th>
            <th className="px-4 py-3">Solicitante</th>
            <th className="px-4 py-3">Fecha</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket.id} className="border-t">
              <td className="px-4 py-3">
                <Link className="text-brand-700 hover:underline" to={`/tickets/${ticket.id}`}>
                  {ticket.codigo}
                </Link>
              </td>
              <td className="px-4 py-3">{ticket.titulo}</td>
              <td className="px-4 py-3">
                <StatusBadge label={ticket.estado} />
              </td>
              <td className="px-4 py-3">
                <StatusBadge label={ticket.prioridad} />
              </td>
              <td className="px-4 py-3">{ticket.solicitante}</td>
              <td className="px-4 py-3">{formatDate(ticket.created_at)}</td>
            </tr>
          ))}
          {!tickets.length && (
            <tr>
              <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                No hay tickets para mostrar.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default TicketList;
