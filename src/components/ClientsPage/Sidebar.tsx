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
    active === "direcciones" || active === "agregar-direccion"
  );
  return (
    <>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onToggle}
            className="fixed inset-0 bg-black/50 z-30 md:hidden"
          />
        )}
      </AnimatePresence>

      <aside
        className={`fixed md:fixed top-0 left-0 z-40 h-screen w-64 bg-black flex flex-col transition-transform duration-300 ease-in-out ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        <div className="px-6 pt-8 pb-6 border-b border-white/10">
          <h2 className="text-white font-black text-lg uppercase tracking-tight leading-none">
            LAS DELICIAS
          </h2>
          <p className="text-brand-red font-black text-xs tracking-[0.5em] uppercase mt-1">
            Mi Cuenta
          </p>
        </div>

        <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
          <button
            onClick={() => onNavigate("perfil")}
            className={`group relative flex items-center gap-4 w-full px-6 py-3.5 text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
              active === "perfil"
                ? "text-brand-red bg-white/10"
                : "text-gray-500 hover:text-white hover:bg-white/5"
            }`}
          >
            {active === "perfil" && (
              <motion.div
                layoutId="indicator"
                className="absolute left-0 top-0 bottom-0 w-1 bg-brand-red rounded-r-full"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
            </svg>
            <span>Mi Perfil</span>
          </button>

          <button
            onClick={() => onNavigate("pedidos")}
            className={`group relative flex items-center gap-4 w-full px-6 py-3.5 text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
              active === "pedidos"
                ? "text-brand-red bg-white/10"
                : "text-gray-500 hover:text-white hover:bg-white/5"
            }`}
          >
            {active === "pedidos" && (
              <motion.div
                layoutId="indicator"
                className="absolute left-0 top-0 bottom-0 w-1 bg-brand-red rounded-r-full"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
            </svg>
            <span>Mis Pedidos</span>
          </button>

          <button
            onClick={() => onNavigate("historial")}
            className={`group relative flex items-center gap-4 w-full px-6 py-3.5 text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
              active === "historial"
                ? "text-brand-red bg-white/10"
                : "text-gray-500 hover:text-white hover:bg-white/5"
            }`}
          >
            {active === "historial" && (
              <motion.div
                layoutId="indicator"
                className="absolute left-0 top-0 bottom-0 w-1 bg-brand-red rounded-r-full"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Historial</span>
          </button>

          <div>
            <button
              onClick={() => setDireccionesOpen(!direccionesOpen)}
              className={`group relative flex items-center gap-4 w-full px-6 py-3.5 text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
                active === "direcciones" || active === "agregar-direccion"
                  ? "text-brand-red bg-white/10"
                  : "text-gray-500 hover:text-white hover:bg-white/5"
              }`}
            >
              {(active === "direcciones" || active === "agregar-direccion") && (
                <motion.div
                  layoutId="indicator"
                  className="absolute left-0 top-0 bottom-0 w-1 bg-brand-red rounded-r-full"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
              </svg>
              <span className="flex-1 text-left">Mis Direcciones</span>
              <svg
                className={`w-4 h-4 transition-transform duration-200 ${direccionesOpen ? "rotate-180" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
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
                  <div className="py-1">
                    <button
                      onClick={() => {
                        onNavigate("agregar-direccion");
                        setDireccionesOpen(true);
                      }}
                      className={`group relative flex items-center gap-4 w-full pl-14 pr-6 py-3 text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
                        active === "agregar-direccion"
                          ? "text-brand-red"
                          : "text-gray-500 hover:text-white"
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      Agregar Dirección
                    </button>
                    <button
                      onClick={() => {
                        onNavigate("direcciones");
                        setDireccionesOpen(true);
                      }}
                      className={`group relative flex items-center gap-4 w-full pl-14 pr-6 py-3 text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
                        active === "direcciones"
                          ? "text-brand-red"
                          : "text-gray-500 hover:text-white"
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      Administrar Direcciones
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        <div className="px-4 py-3 border-t border-white/10">
          <button
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              window.location.href = "/";
            }}
            className="group relative flex items-center gap-4 w-full px-2 py-3 text-sm font-bold uppercase tracking-wider transition-all duration-200 text-gray-500 hover:text-brand-red hover:bg-white/5 rounded-lg"
          >
            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
            </svg>
            <span>Cerrar Sesión</span>
          </button>
        </div>

        <div className="px-6 py-4 border-t border-white/10">
          <p className="text-[10px] text-gray-600 font-semibold tracking-wider uppercase">
            Las Delicias de la Birria
          </p>
          <p className="text-[10px] text-gray-700 font-semibold tracking-wider uppercase">
            &copy; {new Date().getFullYear()}
          </p>
        </div>
      </aside>
    </>
  );
}
