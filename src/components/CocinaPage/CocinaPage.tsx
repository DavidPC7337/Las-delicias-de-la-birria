import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar from "./Sidebar";
import CocinaPanel from "../CocinaPanel/CocinaPanel";
import Perfil from "../DashboardPage/Perfil";
import { roleLabel } from "../../lib/roleLabels";

const tipoLabel = (t: "comida" | "bebida") => t === "comida" ? "Comida" : "Bebidas";

export default function CocinaPage({ initialTab = "pedidos" }: { initialTab?: string }) {
  const [active, setActive] = useState(initialTab);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tipo, setTipo] = useState<"comida" | "bebida">("comida");

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await fetch("/api/auth/session", { credentials: "include" });
        const json = await res.json();
        if (json.success && json.data.authenticated) setUserRole(json.data.user.rol);
      } catch {}
    };
    fetchSession();
  }, []);

  const isLocked = userRole === "Cocinero Comida" || userRole === "Cocinero Bebidas";
  const lockedTipo: "comida" | "bebida" = userRole === "Cocinero Bebidas" ? "bebida" : "comida";
  const activeTipo = isLocked ? lockedTipo : tipo;

  const displayName = isLocked
    ? "Cocina · " + tipoLabel(lockedTipo)
    : "Panel de Cocina";

  const roleName = userRole ? roleLabel(userRole) : "";

  const sectionTitles: Record<string, { title: string; subtitle: string }> = {
    pedidos: {
      title: "Pedidos",
      subtitle: isLocked
        ? `Órdenes de ${tipoLabel(activeTipo).toLowerCase()} pendientes de preparación`
        : `Órdenes pendientes — mostrando ${tipoLabel(activeTipo).toLowerCase()}`,
    },
    perfil: { title: "Mi Perfil", subtitle: "Información de tu cuenta" },
  };

  const renderSection = () => {
    switch (active) {
      case "pedidos":
        return <CocinaPanel tipo={activeTipo} />;
      case "perfil":
        return <Perfil />;
      default:
        return <CocinaPanel tipo={activeTipo} />;
    }
  };

  const { title, subtitle } = sectionTitles[active] ?? { title: "", subtitle: "" };

  return (
    <div className="flex min-h-screen bg-[#f1f1f1] overflow-hidden">
      <Sidebar
        active={active}
        onNavigate={setActive}
        mobileOpen={mobileOpen}
        onToggle={() => setMobileOpen(!mobileOpen)}
        displayName={displayName}
        roleName={roleName}
        tipo={activeTipo}
        showTipoToggle={!isLocked}
        onTipoChange={setTipo}
      />

      <div className="flex-1 min-w-0 xl:ml-64 min-h-screen">
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gray-200 px-4 py-3 sm:px-6 sm:py-4 md:px-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <button
                onClick={() => setMobileOpen(true)}
                className="xl:hidden text-gray-600 hover:text-black transition-colors"
                aria-label="Abrir menú de navegación"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl md:text-2xl font-black text-black uppercase tracking-tight truncate">
                  {title}
                  {active === "pedidos" && (
                    <span className="ml-2 text-sm font-bold text-gray-400 uppercase tracking-wider">
                      / {tipoLabel(activeTipo)}
                    </span>
                  )}
                </h1>
                <p className="text-[10px] sm:text-xs md:text-sm text-gray-500 font-semibold tracking-wide truncate">{subtitle}</p>
              </div>
            </div>

            {isLocked && roleName && (
              <div className="hidden md:flex items-center gap-2 bg-brand-red/10 border border-brand-red/20 rounded-xl px-4 py-2">
                <div className="w-2 h-2 rounded-full bg-brand-red" />
                <span className="text-xs font-bold text-brand-red uppercase tracking-wider">{roleName}</span>
              </div>
            )}
          </div>

          {active === "pedidos" && (
            <div className="flex items-center gap-2 mt-3">
              <div className={`h-1 w-16 rounded-full ${activeTipo === "comida" ? "bg-brand-red" : "bg-sky-500"}`} />
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                {activeTipo === "comida" ? "Sección de Comida" : "Sección de Bebidas"}
              </span>
            </div>
          )}
        </header>

        <div className="px-4 sm:px-6 md:px-10 pt-2 sm:pt-3 md:pt-5 pb-4 sm:pb-6 md:pb-10">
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
}
