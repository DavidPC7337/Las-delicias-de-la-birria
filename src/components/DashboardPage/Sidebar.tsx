import { motion, AnimatePresence } from "framer-motion";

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
            Dashboard
          </p>
        </div>

        <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
          <button
            onClick={() => onNavigate("resumen")}
            className={`group relative flex items-center gap-4 w-full px-6 py-3.5 text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
              active === "resumen"
                ? "text-brand-red bg-white/10"
                : "text-gray-500 hover:text-white hover:bg-white/5"
            }`}
          >
            {active === "resumen" && (
              <motion.div
                layoutId="indicator"
                className="absolute left-0 top-0 bottom-0 w-1 bg-brand-red rounded-r-full"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <svg
              className="w-5 h-5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
              />
            </svg>
            <span>Resumen</span>
          </button>

          <button
            onClick={() => onNavigate("clientes")}
            className={`group relative flex items-center gap-4 w-full px-6 py-3.5 text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
              active === "clientes"
                ? "text-brand-red bg-white/10"
                : "text-gray-500 hover:text-white hover:bg-white/5"
            }`}
          >
            {active === "clientes" && (
              <motion.div
                layoutId="indicator"
                className="absolute left-0 top-0 bottom-0 w-1 bg-brand-red rounded-r-full"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <svg
              className="w-5 h-5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
              />
            </svg>
            <span>Clientes</span>
          </button>

          <button
            onClick={() => onNavigate("productos")}
            className={`group relative flex items-center gap-4 w-full px-6 py-3.5 text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
              active === "productos"
                ? "text-brand-red bg-white/10"
                : "text-gray-500 hover:text-white hover:bg-white/5"
            }`}
          >
            {active === "productos" && (
              <motion.div
                layoutId="indicator"
                className="absolute left-0 top-0 bottom-0 w-1 bg-brand-red rounded-r-full"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <svg
              className="w-5 h-5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m6 4.125l2.25 2.25m0 0l2.25 2.25M12 11.625l2.25-2.25M12 11.625l-2.25 2.25M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
              />
            </svg>
            <span>Productos</span>
          </button>

          <button
            onClick={() => onNavigate("combos")}
            className={`group relative flex items-center gap-4 w-full px-6 py-3.5 text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
              active === "combos"
                ? "text-brand-red bg-white/10"
                : "text-gray-500 hover:text-white hover:bg-white/5"
            }`}
          >
            {active === "combos" && (
              <motion.div
                layoutId="indicator"
                className="absolute left-0 top-0 bottom-0 w-1 bg-brand-red rounded-r-full"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <svg
              className="w-5 h-5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z"
              />
            </svg>
            <span>Combos</span>
          </button>

          <button
            onClick={() => onNavigate("graficas")}
            className={`group relative flex items-center gap-4 w-full px-6 py-3.5 text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
              active === "graficas"
                ? "text-brand-red bg-white/10"
                : "text-gray-500 hover:text-white hover:bg-white/5"
            }`}
          >
            {active === "graficas" && (
              <motion.div
                layoutId="indicator"
                className="absolute left-0 top-0 bottom-0 w-1 bg-brand-red rounded-r-full"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <svg
              className="w-5 h-5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"
              />
            </svg>
            <span>Gráficas</span>
          </button>
        </nav>

        <div className="px-4 py-3 border-t border-white/10 space-y-1">
          <button
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              window.location.href = "/";
            }}
            className="group relative flex items-center gap-4 w-full px-2 py-3 text-sm font-bold uppercase tracking-wider transition-all duration-200 text-gray-500 hover:text-brand-red hover:bg-white/5 rounded-lg"
          >
            <svg
              className="w-5 h-5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"
              />
            </svg>
            <span>Cerrar Sesión</span>
          </button>

          <button
            onClick={() => onNavigate("perfil")}
            className={`group relative flex items-center gap-4 w-full px-2 py-3 text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
              active === "perfil"
                ? "text-brand-red bg-white/10"
                : "text-gray-500 hover:text-white hover:bg-white/5"
            } rounded-lg`}
          >
            {active === "perfil" && (
              <motion.div
                layoutId="indicator-bottom"
                className="absolute left-0 top-0 bottom-0 w-1 bg-brand-red rounded-r-full"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <svg
              className="w-5 h-5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
              />
            </svg>
            <span>Mi Perfil</span>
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
