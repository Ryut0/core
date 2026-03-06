import { useEffect, useState } from "react";
import MainLayout from "../components/layout/MainLayout";
import DashboardStats from "../components/tickets/DashboardStats";
import TicketList from "../components/tickets/TicketList";
import FeedbackMessage from "../components/common/FeedbackMessage";
import LoadingBlock from "../components/common/LoadingBlock";
import EmptyState from "../components/common/EmptyState";
import { useAuth } from "../context/AuthContext";
import { getDashboardStats } from "../services/dashboardService";
import { getTickets } from "../services/ticketService";

function DashboardPage() {
  const { token, user } = useAuth();
  const [stats, setStats] = useState(null);
  const [latest, setLatest] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        setError("");
        const tickets = await getTickets(token);
        setLatest(tickets.slice(0, 5));
        if (user.rol === "Administrador" || user.rol === "Soporte") {
          const data = await getDashboardStats(token);
          setStats(data);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [token, user.rol]);

  return (
    <MainLayout>
      <div className="space-y-6">
        <h2 className="text-2xl font-semibold text-slate-800">Dashboard</h2>
        <FeedbackMessage type="error" message={error} />
        {loading ? <LoadingBlock message="Cargando dashboard..." /> : null}
        {stats ? <DashboardStats summary={stats.summary} /> : null}
        <section>
          <h3 className="mb-3 text-lg font-semibold text-slate-700">Ultimos tickets</h3>
          {!loading && latest.length === 0 ? (
            <EmptyState message="No hay tickets recientes." />
          ) : (
            <TicketList tickets={latest} />
          )}
        </section>
      </div>
    </MainLayout>
  );
}

export default DashboardPage;
