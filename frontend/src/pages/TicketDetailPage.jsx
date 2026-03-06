import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MainLayout from "../components/layout/MainLayout";
import StatusBadge from "../components/tickets/StatusBadge";
import FeedbackMessage from "../components/common/FeedbackMessage";
import LoadingBlock from "../components/common/LoadingBlock";
import EmptyState from "../components/common/EmptyState";
import { useAuth } from "../context/AuthContext";
import { addComment, getTicketById, updateTicketStatus } from "../services/ticketService";
import { formatDate } from "../utils/formatters";

function TicketDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadTicket() {
    setLoading(true);
    try {
      setError("");
      const data = await getTicketById(id, token);
      setTicket(data);
    } catch (err) {
      setError(err.message);
      setTicket(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTicket();
  }, [id, token]);

  async function handleAddComment(event) {
    event.preventDefault();
    setSuccess("");
    if (comment.trim().length < 3) {
      setError("El comentario debe tener al menos 3 caracteres.");
      return;
    }
    try {
      setError("");
      await addComment(
        id,
        { mensaje: comment, esInterno: user.rol !== "Empleado" ? 1 : 0 },
        token
      );
      setComment("");
      setSuccess("Respuesta registrada correctamente.");
      loadTicket();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleChangeStatus(estadoId, mensajeExito) {
    try {
      setError("");
      setSuccess("");
      await updateTicketStatus(id, { estadoId, solucion: "Gestionado por soporte" }, token);
      setSuccess(mensajeExito);
      loadTicket();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <MainLayout>
      {loading ? (
        <LoadingBlock message="Cargando ticket..." />
      ) : !ticket ? (
        <EmptyState message="No se pudo cargar el ticket." />
      ) : (
        <div className="space-y-4">
          <button
            onClick={() => navigate(-1)}
            className="rounded border bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            Volver atras
          </button>
          <h2 className="text-2xl font-semibold text-slate-800">
            {ticket.codigo} - {ticket.titulo}
          </h2>
          <FeedbackMessage type="error" message={error} />
          <FeedbackMessage type="success" message={success} />
          <div className="rounded border bg-white p-4">
            <p className="mb-3 text-slate-700">{ticket.descripcion}</p>
            <div className="flex flex-wrap gap-2">
              <StatusBadge label={ticket.estado} />
              <StatusBadge label={ticket.prioridad} />
            </div>
            <div className="mt-3 text-sm text-slate-600">
              <p>Solicitante: {ticket.solicitante}</p>
              <p>Categoria: {ticket.categoria}</p>
              <p>Fecha: {formatDate(ticket.created_at)}</p>
            </div>
            {(user.rol === "Administrador" || user.rol === "Soporte") && (
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => handleChangeStatus(2, "Ticket marcado como En proceso.")}
                  className="rounded bg-amber-600 px-4 py-2 text-white hover:bg-amber-700"
                >
                  Marcar en proceso
                </button>
                <button
                  onClick={() => handleChangeStatus(3, "Ticket marcado como Resuelto.")}
                  className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                >
                  Marcar resuelto
                </button>
                <button
                  onClick={() => handleChangeStatus(4, "Caso cerrado correctamente.")}
                  className="rounded bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700"
                >
                  Cerrar ticket
                </button>
              </div>
            )}
          </div>

          <section className="rounded border bg-white p-4">
            <h3 className="mb-3 text-lg font-semibold text-slate-700">Comentarios</h3>
            {!ticket.comments?.length ? (
              <EmptyState message="Aun no hay comentarios." />
            ) : (
              <div className="space-y-3">
                {ticket.comments.map((c) => (
                  <div key={c.id} className="rounded border p-3">
                    <div className="text-sm font-semibold text-slate-700">{c.autor}</div>
                    <div className="text-sm text-slate-600">{formatDate(c.created_at)}</div>
                    <p className="mt-1 text-slate-700">{c.mensaje}</p>
                  </div>
                ))}
              </div>
            )}
            <form onSubmit={handleAddComment} className="mt-4 space-y-2">
              <textarea
                rows={3}
                className="w-full rounded border px-3 py-2"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Agregar comentario..."
              />
              <button type="submit" className="rounded bg-brand-600 px-4 py-2 text-white">
                Guardar comentario
              </button>
            </form>
          </section>
        </div>
      )}
    </MainLayout>
  );
}

export default TicketDetailPage;
