"use client";
import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

interface Stats {
  totalConversations: number;
  activeConversations: number;
  totalMessages: number;
  totalReservations: number;
  confirmedReservations: number;
  cancelledReservations: number;
  totalCustomers: number;
  agentMessages: number;
  userMessages: number;
  dailyActivity: Array<{ day: string; messages: number; reservations: number }>;
  responseRate: number;
}

function StatCard({ label, value, sub, color }: { label: string; value: number | string; sub?: string; color: string }) {
  return (
    <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
      <div className="text-sm text-gray-500 mb-1">{label}</div>
      <div className={`text-3xl font-bold ${color}`}>{value}</div>
      {sub && <div className="text-xs text-gray-400 mt-1">{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then((d) => { setStats(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        <div className="text-center">
          <div className="text-4xl mb-3">⏳</div>
          <div>Cargando métricas...</div>
        </div>
      </div>
    );
  }

  if (!stats) return <div className="p-8 text-red-500">Error al cargar métricas</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Resumen de actividad del agente IA en Instagram</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Conversaciones" value={stats.totalConversations} sub={`${stats.activeConversations} activas`} color="text-blue-600" />
        <StatCard label="Clientes" value={stats.totalCustomers} sub="Usuarios únicos" color="text-purple-600" />
        <StatCard label="Reservas" value={stats.confirmedReservations} sub={`${stats.cancelledReservations} canceladas`} color="text-orange-600" />
        <StatCard label="Tasa de respuesta" value={`${stats.responseRate}%`} sub={`${stats.totalMessages} mensajes totales`} color="text-green-600" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Mensajes por día (últimos 7 días)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stats.dailyActivity}>
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="messages" fill="#f97316" radius={[4, 4, 0, 0]} name="Mensajes" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Reservas por día (últimos 7 días)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={stats.dailyActivity}>
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="reservations" stroke="#7c3aed" strokeWidth={2} dot={{ r: 4 }} name="Reservas" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Mensajes</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Clientes</span>
              <span className="font-semibold text-gray-900">{stats.userMessages}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Agente IA</span>
              <span className="font-semibold text-orange-600">{stats.agentMessages}</span>
            </div>
            <div className="h-px bg-gray-100" />
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Total</span>
              <span className="font-bold text-gray-900">{stats.totalMessages}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Reservas</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Confirmadas</span>
              <span className="font-semibold text-green-600">{stats.confirmedReservations}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Canceladas</span>
              <span className="font-semibold text-red-500">{stats.cancelledReservations}</span>
            </div>
            <div className="h-px bg-gray-100" />
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Total</span>
              <span className="font-bold text-gray-900">{stats.totalReservations}</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-5 text-white">
          <h2 className="text-sm font-semibold opacity-90 mb-3">Agente IA</h2>
          <div className="space-y-2">
            <div className="text-3xl font-bold">{stats.responseRate}%</div>
            <div className="text-sm opacity-90">Tasa de respuesta</div>
            <div className="mt-4 text-xs opacity-75">
              El agente ha respondido {stats.agentMessages} de {stats.userMessages} mensajes recibidos
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
