import { useAuth } from "../../context/AuthContext";

function Navbar() {
  const { user, signOut } = useAuth();

  return (
    <header className="border-b bg-white px-6 py-3">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <h1 className="text-lg font-semibold text-slate-800">Core Help Desk</h1>
        <div className="flex items-center gap-4">
          <div className="text-sm text-slate-600">
            {user?.nombre} ({user?.rol})
          </div>
          <button
            onClick={signOut}
            className="rounded bg-slate-800 px-3 py-2 text-sm text-white hover:bg-slate-700"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
