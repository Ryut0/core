import { useState } from "react";
import FeedbackMessage from "../common/FeedbackMessage";

function TicketForm({ categories, priorities, onSubmit, loading }) {
  const [form, setForm] = useState({
    titulo: "",
    descripcion: "",
    categoriaId: "",
    prioridadId: "",
    equipoId: ""
  });
  const [formError, setFormError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    if (form.titulo.trim().length < 5) {
      setFormError("El titulo debe tener al menos 5 caracteres.");
      return;
    }
    if (form.descripcion.trim().length < 10) {
      setFormError("La descripcion debe tener al menos 10 caracteres.");
      return;
    }
    if (!form.categoriaId || !form.prioridadId) {
      setFormError("Debes seleccionar categoria y prioridad.");
      return;
    }
    if (form.equipoId && Number(form.equipoId) <= 0) {
      setFormError("El ID de equipo debe ser un numero positivo.");
      return;
    }

    onSubmit(form);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded border bg-white p-6">
      <FeedbackMessage type="error" message={formError} />
      <div>
        <label className="mb-1 block text-sm text-slate-700">Título</label>
        <input
          required
          name="titulo"
          value={form.titulo}
          onChange={handleChange}
          className="w-full rounded border px-3 py-2"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm text-slate-700">Descripción</label>
        <textarea
          required
          name="descripcion"
          value={form.descripcion}
          onChange={handleChange}
          rows={4}
          className="w-full rounded border px-3 py-2"
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-slate-700">Categoría</label>
          <select
            required
            name="categoriaId"
            value={form.categoriaId}
            onChange={handleChange}
            className="w-full rounded border px-3 py-2"
          >
            <option value="">Selecciona categoría</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nombre}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-700">Prioridad</label>
          <select
            required
            name="prioridadId"
            value={form.prioridadId}
            onChange={handleChange}
            className="w-full rounded border px-3 py-2"
          >
            <option value="">Selecciona prioridad</option>
            {priorities.map((priority) => (
              <option key={priority.id} value={priority.id}>
                {priority.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="mb-1 block text-sm text-slate-700">ID Equipo (opcional)</label>
        <input
          type="number"
          name="equipoId"
          value={form.equipoId}
          onChange={handleChange}
          className="w-full rounded border px-3 py-2"
        />
      </div>
      <button
        disabled={loading}
        type="submit"
        className="rounded bg-brand-600 px-4 py-2 text-white hover:bg-brand-700 disabled:opacity-70"
      >
        {loading ? "Guardando..." : "Crear ticket"}
      </button>
    </form>
  );
}

export default TicketForm;
