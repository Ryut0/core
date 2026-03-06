import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MainLayout from "../components/layout/MainLayout";
import TicketForm from "../components/tickets/TicketForm";
import FeedbackMessage from "../components/common/FeedbackMessage";
import LoadingBlock from "../components/common/LoadingBlock";
import { useAuth } from "../context/AuthContext";
import { createTicket } from "../services/ticketService";
import { getCatalog } from "../services/catalogService";

function NewTicketPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [priorities, setPriorities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingCatalogs, setLoadingCatalogs] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadCatalogs() {
      setLoadingCatalogs(true);
      try {
        setError("");
        const [cats, prios] = await Promise.all([
          getCatalog("categorias", token),
          getCatalog("prioridades", token)
        ]);
        setCategories(cats);
        setPriorities(prios);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingCatalogs(false);
      }
    }
    loadCatalogs();
  }, [token]);

  async function handleSubmit(formData) {
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const payload = {
        ...formData,
        categoriaId: Number(formData.categoriaId),
        prioridadId: Number(formData.prioridadId),
        equipoId: formData.equipoId ? Number(formData.equipoId) : null
      };
      const created = await createTicket(payload, token);
      setSuccess("Ticket creado correctamente.");
      navigate(`/tickets/${created.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <MainLayout>
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-slate-800">Reportar problema</h2>
        <FeedbackMessage type="error" message={error} />
        <FeedbackMessage type="success" message={success} />
        {loadingCatalogs ? (
          <LoadingBlock message="Cargando formularios..." />
        ) : (
          <TicketForm
            categories={categories}
            priorities={priorities}
            onSubmit={handleSubmit}
            loading={loading}
          />
        )}
      </div>
    </MainLayout>
  );
}

export default NewTicketPage;
