import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar from "./Sidebar";
import Pedidos from "./Pedidos";
import Completados from "./Completados";

export const WaitressPanel = () => {
  const [active, setActive] = useState("pedidos");
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderSection = () => {
    switch (active) {
      case "pedidos":
        return <Pedidos />;
      case "completados":
        return <Completados />;
      default:
        return <Pedidos />;
    }
  };

  const titleMap: Record<string, { title: string; subtitle: string }> = {
    pedidos: { title: "Pedidos", subtitle: "Administración de pedidos activos" },
    completados: { title: "Completados", subtitle: "Historial de pedidos entregados y cancelados" },
  };

  const { title, subtitle } = titleMap[active] ?? { title: "", subtitle: "" };

  return (
    <div className="flex min-h-screen bg-[#f1f1f1] overflow-hidden">
      <Sidebar
        active={active}
        onNavigate={(s) => {
          setActive(s);
          setMobileOpen(false);
        }}
        mobileOpen={mobileOpen}
        onToggle={() => setMobileOpen(!mobileOpen)}
      />

      <div className="flex-1 md:ml-64 min-h-screen">
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gray-200 px-4 py-3 sm:px-6 sm:py-4 md:px-10">
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden text-gray-600 hover:text-black transition-colors"
              aria-label="Abrir menú de navegación"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl md:text-2xl font-black text-black uppercase tracking-tight truncate">{title}</h1>
              <p className="text-[10px] sm:text-xs md:text-sm text-gray-500 font-semibold tracking-wide truncate">{subtitle}</p>
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-6 md:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {renderSection()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
