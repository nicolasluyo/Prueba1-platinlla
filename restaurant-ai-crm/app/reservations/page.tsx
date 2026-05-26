"use client";
import { useEffect, useState } from "react";

interface Reservation {
  id: string;
  name: string;
  date: string;
  time: string;
  partySize: number;
  phone: string | null;
  notes: string | null;
  status: string;
  createdAt: string;
  customer: { username: string } | null;
}

const STATUS_LABELS: Record<string, { label: string; class: string }> = {
  confirmed: { label: "Confirmada", class: "bg-green-100 text-green-700" },
  cancelled: { label: "Cancelada", class: "bg-red-100 text-red-600" },
  completed: { label: "Completada", class: "bg-gray-100 text-gray-600" },
};

export default function ReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", date: "", time: "20:00", partySize: 2, phone: "", notes: "" });

  const fetchReservations = () => {
    const url = filter === "all" ? "/api/reservations" : `/api/reservations?status=${filter}`;
    fetch(url).then((r) => r.json()).then((d) => { setReservations(d.reservations ?? []); setLoading(false); });
  };

  useEffect(() => { fetchReservations(); }, [filter]);

  const cancel = async (id: string) => {
    if (!confirm("¿Cancelar esta reserva?")) return;
    await fetch(`/api/reservations/${id}`, { method: "DELETE" });
    fetchReservations();
  };

  const complete = async (id: string) => {
    await fetch(`/api/reservations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "completed" }),
    });
    fetchReservations();
  };

  const createReservation = async () => {
    await fetch("/api/reservations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, partySize: Number(form.partySize) }),
    });
    setShowForm(false);
    setForm({ name: "", date: "", time: "20:00", partySize: 2, phone: "", notes: "" });
    fetchReservations();
  };

  const timeSlots = ["13:00", "13:30", "14:00", "14:30", "15:00", "20:00", "20:30", "21:00", "21:30", "22:00"];

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reservas</h1>
          <p className="text-gray-500 mt-1">Gestión de reservas del restaurante</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors"
        >
          + Nueva reserva
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {[["all", "Todas"], ["confirmed", "Confirmadas"], ["completed", "Completadas"], ["cancelled", "Canceladas"]].map(([val, label]) => (
          <button
            key={val}
            onClick={() => setFilter(val)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === val ? "bg-orange-500 text-white" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* New reservation form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-4">Nueva Reserva</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Nombre *</label>
              <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nombre del cliente" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Teléfono</label>
              <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+34 000 000 000" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Fecha *</label>
              <input type="date" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Hora *</label>
              <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })}>
                {timeSlots.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Personas *</label>
              <input type="number" min={1} max={10} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" value={form.partySize} onChange={(e) => setForm({ ...form, partySize: Number(e.target.value) })} />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Notas</label>
              <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Alergias, ocasión especial..." />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={createReservation} className="px-4 py-2 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600">Crear reserva</button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200">Cancelar</button>
          </div>
        </div>
      )}

      {/* Reservations table */}
      {loading ? (
        <div className="text-center py-16 text-gray-400">Cargando...</div>
      ) : reservations.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-3">📅</div>
          <div>No hay reservas para este filtro.</div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Cliente</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Fecha</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Hora</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Personas</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Estado</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Notas</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reservations.map((r) => {
                const s = STATUS_LABELS[r.status] ?? STATUS_LABELS.confirmed;
                return (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">{r.name}</div>
                      {r.phone && <div className="text-xs text-gray-400">{r.phone}</div>}
                      {r.customer && <div className="text-xs text-orange-500">@{r.customer.username}</div>}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{r.date}</td>
                    <td className="px-4 py-3 text-gray-700 font-mono">{r.time}</td>
                    <td className="px-4 py-3 text-gray-700">👥 {r.partySize}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${s.class}`}>{s.label}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs max-w-32 truncate">{r.notes ?? "—"}</td>
                    <td className="px-4 py-3">
                      {r.status === "confirmed" && (
                        <div className="flex gap-2">
                          <button onClick={() => complete(r.id)} className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200">Completar</button>
                          <button onClick={() => cancel(r.id)} className="text-xs px-2 py-1 bg-red-50 text-red-600 rounded hover:bg-red-100">Cancelar</button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
