import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const baseItems = [
  { to: "/", label: "Dashboard" },
  { to: "/tickets", label: "Tickets" },
  { to: "/tickets/new", label: "Reportar problema" }
];

function Sidebar() {
  const { user } = useAuth();
  const location = useLocation();

  const items =
    user?.rol === "Administrador"
      ? [...baseItems, { to: "/admin", label: "Administración" }]
      : baseItems;

  return (
    <aside className="min-h-[calc(100vh-57px)] w-64 border-r bg-white p-4">
      <nav className="space-y-1">
        {items.map((item) => {
          const active = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`block rounded px-3 py-2 text-sm ${
                active ? "bg-brand-600 text-white" : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
