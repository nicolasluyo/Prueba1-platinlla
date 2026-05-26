"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/", label: "Dashboard", icon: "📊" },
  { href: "/conversations", label: "Conversaciones", icon: "💬" },
  { href: "/reservations", label: "Reservas", icon: "📅" },
  { href: "/demo", label: "Demo IA", icon: "🤖" },
];

export default function Sidebar() {
  const path = usePathname();
  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col shrink-0">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-white font-bold text-lg">K</div>
          <div>
            <div className="font-bold text-gray-900">El Kiosco</div>
            <div className="text-xs text-gray-500">CRM · Agente IA</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              path === item.href
                ? "bg-orange-50 text-orange-700"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <span>{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          Agente activo
        </div>
      </div>
    </aside>
  );
}
