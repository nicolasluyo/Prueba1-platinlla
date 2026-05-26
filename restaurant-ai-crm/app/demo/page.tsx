"use client";
import { useEffect, useRef, useState } from "react";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  loading?: boolean;
}

const QUICK_MESSAGES = [
  "¿Cuál es el menú?",
  "Quiero hacer una reserva para 2 personas",
  "¿Tienen disponibilidad el viernes a las 21:00?",
  "¿Cuánto cuesta el pulpo?",
  "Reserva para María García, mañana a las 20:00, 3 personas",
  "¿A qué hora cierran?",
];

export default function DemoPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [username, setUsername] = useState("usuario_demo");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || sending) return;
    const userMsg: ChatMessage = { role: "user", content: text };
    const loadingMsg: ChatMessage = { role: "assistant", content: "", loading: true };
    setMessages((prev) => [...prev, userMsg, loadingMsg]);
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, instagramId: `demo_${username}`, username }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { role: "assistant", content: data.reply ?? data.error ?? "Error" },
      ]);
    } catch {
      setMessages((prev) => [...prev.slice(0, -1), { role: "assistant", content: "Error de conexión. Verifica tu ANTHROPIC_API_KEY." }]);
    } finally {
      setSending(false);
    }
  };

  const reset = async () => {
    await fetch("/api/demo", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ instagramId: `demo_${username}` }),
    });
    setMessages([]);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Demo del Agente IA</h1>
        <p className="text-gray-500 mt-1">Simula una conversación de Instagram con el asistente de El Kiosco</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat simulator */}
        <div className="lg:col-span-2 flex flex-col">
          {/* Phone mockup */}
          <div className="bg-gray-900 rounded-t-3xl p-3 pb-0">
            <div className="bg-white rounded-2xl rounded-b-none overflow-hidden" style={{ height: 520 }}>
              {/* Instagram DM header */}
              <div className="bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3">
                <div className="w-9 h-9 bg-gradient-to-br from-orange-400 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-sm">K</div>
                <div className="flex-1">
                  <div className="font-semibold text-sm text-gray-900">elkioscorestaurante</div>
                  <div className="text-xs text-gray-400">Activo ahora · Instagram</div>
                </div>
                <div className="text-gray-400 text-lg">📞</div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50" style={{ height: 380 }}>
                {messages.length === 0 && (
                  <div className="text-center py-8 text-gray-400 text-sm">
                    <div className="text-3xl mb-2">👋</div>
                    Escribe un mensaje o usa los ejemplos rápidos
                  </div>
                )}
                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    {msg.role === "assistant" && (
                      <div className="w-6 h-6 bg-gradient-to-br from-orange-400 to-pink-500 rounded-full flex items-center justify-center text-white text-xs font-bold mr-2 mt-1 shrink-0">K</div>
                    )}
                    <div className={`max-w-48 rounded-2xl px-3 py-2 text-sm ${
                      msg.role === "user"
                        ? "bg-blue-500 text-white rounded-br-sm"
                        : "bg-white text-gray-800 rounded-bl-sm shadow-sm"
                    }`}>
                      {msg.loading ? (
                        <div className="flex gap-1 py-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} />
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
                        </div>
                      ) : (
                        <span className="whitespace-pre-wrap">{msg.content}</span>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="border-t border-gray-100 px-3 py-2 flex items-center gap-2 bg-white">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="Mensaje..."
                  disabled={sending}
                  className="flex-1 text-sm outline-none bg-gray-50 rounded-full px-4 py-2 disabled:opacity-50"
                />
                <button
                  onClick={() => sendMessage(input)}
                  disabled={sending || !input.trim()}
                  className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center disabled:opacity-40"
                >
                  <span className="text-white text-sm">→</span>
                </button>
              </div>
            </div>
            <div className="bg-gray-900 h-4 rounded-b-3xl" />
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h2 className="text-sm font-semibold text-gray-700 mb-3">Usuario simulado</h2>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-3"
              placeholder="username"
            />
            <button onClick={reset} className="w-full text-xs px-3 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors">
              🔄 Nueva conversación
            </button>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h2 className="text-sm font-semibold text-gray-700 mb-3">Mensajes de ejemplo</h2>
            <div className="space-y-2">
              {QUICK_MESSAGES.map((msg) => (
                <button
                  key={msg}
                  onClick={() => sendMessage(msg)}
                  disabled={sending}
                  className="w-full text-left text-xs px-3 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-orange-50 hover:text-orange-700 transition-colors disabled:opacity-50 border border-gray-100"
                >
                  {msg}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-orange-50 rounded-xl border border-orange-100 p-4">
            <h2 className="text-sm font-semibold text-orange-800 mb-2">Capacidades del agente</h2>
            <ul className="text-xs text-orange-700 space-y-1">
              <li>✅ Responde preguntas del menú</li>
              <li>✅ Verifica disponibilidad</li>
              <li>✅ Crea reservas automáticamente</li>
              <li>✅ Consulta reservas existentes</li>
              <li>✅ Cancela reservas</li>
              <li>✅ Multiidioma (ES/EN)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
