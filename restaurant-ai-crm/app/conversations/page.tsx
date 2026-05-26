"use client";
import { useEffect, useState } from "react";

interface Message {
  id: string;
  role: string;
  content: string;
  timestamp: string;
}

interface Conversation {
  id: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  customer: { id: string; username: string; name: string | null; instagramId: string };
  messages: Message[];
  _count: { messages: number };
}

export default function ConversationsPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<Conversation & { messages: Message[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/conversations")
      .then((r) => r.json())
      .then((d) => { setConversations(d.conversations ?? []); setLoading(false); });
  }, []);

  const openConversation = async (id: string) => {
    const res = await fetch(`/api/conversations/${id}`);
    const data = await res.json();
    setSelected(data);
  };

  const resolve = async (id: string) => {
    await fetch(`/api/conversations/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "resolved" }) });
    setConversations((prev) => prev.map((c) => c.id === id ? { ...c, status: "resolved" } : c));
    if (selected?.id === id) setSelected((s) => s ? { ...s, status: "resolved" } : s);
  };

  const formatTime = (iso: string) => new Date(iso).toLocaleString("es-ES", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

  return (
    <div className="flex h-full">
      {/* Conversation list */}
      <div className="w-80 border-r border-gray-200 bg-white flex flex-col shrink-0">
        <div className="p-4 border-b border-gray-200">
          <h1 className="font-bold text-gray-900">Conversaciones</h1>
          <p className="text-xs text-gray-500 mt-0.5">{conversations.length} conversaciones</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-400 text-sm">Cargando...</div>
          ) : conversations.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <div className="text-3xl mb-2">💬</div>
              <div className="text-sm">No hay conversaciones aún.<br />Usa la Demo IA para empezar.</div>
            </div>
          ) : (
            conversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => openConversation(conv.id)}
                className={`w-full text-left px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors ${selected?.id === conv.id ? "bg-orange-50 border-l-2 border-l-orange-500" : ""}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm text-gray-900">
                    {conv.customer.name ?? conv.customer.username}
                  </span>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${conv.status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                    {conv.status === "active" ? "Activa" : "Resuelta"}
                  </span>
                </div>
                <div className="text-xs text-gray-500 truncate">
                  {conv.messages[0]?.content ?? "Sin mensajes"}
                </div>
                <div className="text-xs text-gray-400 mt-1 flex items-center justify-between">
                  <span>@{conv.customer.username}</span>
                  <span>{formatTime(conv.updatedAt)}</span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Message thread */}
      <div className="flex-1 flex flex-col bg-gray-50">
        {!selected ? (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <div className="text-5xl mb-3">💬</div>
              <div>Selecciona una conversación</div>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <div>
                <div className="font-semibold text-gray-900">
                  {selected.customer.name ?? selected.customer.username}
                </div>
                <div className="text-sm text-gray-500">@{selected.customer.username} · Instagram</div>
              </div>
              {selected.status === "active" && (
                <button
                  onClick={() => resolve(selected.id)}
                  className="text-sm px-3 py-1.5 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                >
                  Marcar resuelta
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {selected.messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-start" : "justify-end"}`}>
                  <div className={`max-w-xs lg:max-w-md rounded-2xl px-4 py-3 text-sm ${
                    msg.role === "user"
                      ? "bg-white border border-gray-200 text-gray-800"
                      : "bg-orange-500 text-white"
                  }`}>
                    {msg.role === "assistant" && (
                      <div className="text-xs opacity-75 mb-1">🤖 Kiosco Assistant</div>
                    )}
                    {msg.role === "user" && (
                      <div className="text-xs text-gray-400 mb-1">👤 {selected.customer.username}</div>
                    )}
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                    <div className={`text-xs mt-1.5 ${msg.role === "user" ? "text-gray-400" : "text-orange-100"}`}>
                      {formatTime(msg.timestamp)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
