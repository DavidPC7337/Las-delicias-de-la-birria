import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

export default function Sidebar({
  active,
  onNavigate,
  mobileOpen,
  onToggle,
}: {
  active: string;
  onNavigate: (s: string) => void;
  mobileOpen: boolean;
  onToggle: () => void;
}) {
  const [direccionesOpen, setDireccionesOpen] = useState(
    active === "direcciones" || active === "agregar-direccion",
  );

  const links = [
    {
      id: "perfil",
      label: "Mi Perfil",
      icon: "M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z",
    },
    {
      id: "pedidos",
      label: "Mis Pedidos",
      icon: "M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z",
    },
    {
      id: "historial",
      label: "Historial",
      icon: "M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z",
    },
    {
      id: "reportar",
      label: "Reportar Problema",
      icon: "M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z",
    },
    {
      id: "mis-reportes",
      label: "Mis Reportes",
      icon: "M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z",
    },
  ];

  const overlay = (
    <div
      className={`fixed inset-0 bg-black/40 z-30 xl:hidden transition-opacity duration-300 ${mobileOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
      onClick={onToggle}
    />
  );

  const sidebar = (
    <aside
      className={`fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 z-40 flex flex-col transition-transform duration-300 xl:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
    >
      <div className="px-6 py-6 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-red flex items-center justify-center">
            <span className="text-white font-black text-sm">C</span>
          </div>
          <div>
            <h2 className="text-sm font-black text-black uppercase tracking-tight">
              Mi Cuenta
            </h2>
            <p className="text-[10px] font-semibold text-gray-500">Cliente</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {links.map((link) => (
          <button
            key={link.id}
            onClick={() => onNavigate(link.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
              active === link.id
                ? "bg-brand-red text-white shadow-lg shadow-brand-red/20"
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
            }`}
            aria-label={link.label}
          >
            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width={1.8} stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d={link.icon} />
            </svg>
            {link.label}
          </button>
        ))}

        {/* Direcciones accordion */}
        <div>
          <button
            onClick={() => setDireccionesOpen(!direccionesOpen)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
              active === "direcciones" || active === "agregar-direccion"
                ? "bg-brand-red text-white shadow-lg shadow-brand-red/20"
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
            }`}
            aria-label="Mis Direcciones"
            aria-expanded={direccionesOpen}
          >
            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width={1.8} stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
            </svg>
            <span className="flex-1 text-left">Mis Direcciones</span>
            <svg className={`w-4 h-4 shrink-0 transition-transform duration-200 ${direccionesOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </button>
          <AnimatePresence>
            {direccionesOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="py-1 pl-4 space-y-1">
                  <button
                    onClick={() => {
                      onNavigate("agregar-direccion");
                      setDireccionesOpen(true);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                      active === "agregar-direccion"
                        ? "bg-brand-red text-white shadow-lg shadow-brand-red/20"
                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                    }`}
                    aria-label="Agregar Dirección"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                    Agregar Dirección
                  </button>
                  <button
                    onClick={() => {
                      onNavigate("direcciones");
                      setDireccionesOpen(true);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                      active === "direcciones"
                        ? "bg-brand-red text-white shadow-lg shadow-brand-red/20"
                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                    }`}
                    aria-label="Administrar Direcciones"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                    Administrar Direcciones
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </nav>

      <div className="px-4 py-4 border-t border-gray-100">
        <button
          onClick={async () => {
            try {
              const res = await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
              if (!res.ok) throw new Error("Logout failed");
            } catch (err) {
              console.error("Logout error:", err);
            } finally {
              localStorage.removeItem("user");
              localStorage.removeItem("las-delicias-cart");
              window.location.replace("/");
            }
          }}
          className="w-full uppercase flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-all duration-200"
          aria-label="Cerrar sesión"
        >
          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width={1.8} stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
          </svg>
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {overlay}
      {sidebar}
    </>
  );
}
