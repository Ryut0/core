import { useState } from "react";
import MainLayout from "../components/layout/MainLayout";
import FeedbackMessage from "../components/common/FeedbackMessage";
import { useAuth } from "../context/AuthContext";
import { register } from "../services/authService";

function AdminPage() {
  const { token } = useAuth();
  const [form, setForm] = useState({
    nombre: "",
    email: "",
    password: "",
    rolId: 3
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function validateForm() {
    if (form.nombre.trim().length < 3) return "El nombre debe tener al menos 3 caracteres.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return "Debes ingresar un correo valido.";
    if (form.password.length < 8) return "La contrasena debe tener al menos 8 caracteres.";
    if (![1, 2, 3].includes(Number(form.rolId))) return "Rol invalido.";
    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      await register({ ...form, rolId: Number(form.rolId) }, token);
      setMessage("Usuario creado correctamente.");
      setForm({ nombre: "", email: "", password: "", rolId: 3 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <MainLayout>
      <div className="max-w-xl space-y-4">
        <h2 className="text-2xl font-semibold text-slate-800">Panel de administracion</h2>
        <form onSubmit={handleSubmit} className="space-y-4 rounded border bg-white p-6">
          <FeedbackMessage type="error" message={error} />
          <FeedbackMessage type="success" message={message} />
          <input
            required
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            className="w-full rounded border px-3 py-2"
            placeholder="Nombre"
          />
          <input
            required
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            className="w-full rounded border px-3 py-2"
            placeholder="Correo"
          />
          <input
            required
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            className="w-full rounded border px-3 py-2"
            placeholder="Contrasena"
          />
          <select
            name="rolId"
            value={form.rolId}
            onChange={handleChange}
            className="w-full rounded border px-3 py-2"
          >
            <option value={1}>Administrador</option>
            <option value={2}>Soporte</option>
            <option value={3}>Empleado</option>
          </select>
          <button
            type="submit"
            disabled={loading}
            className="rounded bg-brand-600 px-4 py-2 text-white disabled:opacity-70"
          >
            {loading ? "Creando..." : "Crear usuario"}
          </button>
        </form>
      </div>
    </MainLayout>
  );
}

export default AdminPage;
