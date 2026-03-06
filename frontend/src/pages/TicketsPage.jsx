import { useEffect, useState } from "react";
import MainLayout from "../components/layout/MainLayout";
import TicketList from "../components/tickets/TicketList";
import FeedbackMessage from "../components/common/FeedbackMessage";
import LoadingBlock from "../components/common/LoadingBlock";
import EmptyState from "../components/common/EmptyState";
import { useAuth } from "../context/AuthContext";
import { getTickets } from "../services/ticketService";

function TicketsPage() {
  const { token } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadTickets(query = "") {
    setLoading(true);
    try {
      setError("");
      const data = await getTickets(token, query);
      setTickets(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTickets();
  }, [token]);

  function handleSearch(event) {
    event.preventDefault();
    const query = new URLSearchParams({ search }).toString();
    loadTickets(query);
  }

  return (
    <MainLayout>
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-slate-800">Tickets</h2>
        <form className="flex gap-2" onSubmit={handleSearch}>
          <input
            className="w-full rounded border px-3 py-2"
            placeholder="Buscar por codigo o titulo"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="rounded bg-brand-600 px-4 py-2 text-white" type="submit">
            Buscar
          </button>
        </form>
        <FeedbackMessage type="error" message={error} />
        {loading ? <LoadingBlock message="Cargando tickets..." /> : null}
        {!loading && tickets.length === 0 ? (
          <EmptyState message="No se encontraron tickets." />
        ) : (
          <TicketList tickets={tickets} />
        )}
      </div>
    </MainLayout>
  );
}

export default TicketsPage;
