import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar from "./Sidebar";
import Perfil from "./Perfil";
import Pedidos from "./Pedidos";
import Historial from "./Historial";
import MisDirecciones from "./Directions/MisDirecciones";
import ReportarProblema from "./ReportarProblema";
import MisReportes from "./MisReportes";

export const ClientsPage = () => {
  const [active, setActive] = useState("perfil");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab");
    if (tab && ["perfil", "pedidos", "historial", "direcciones", "reportar", "mis-reportes"].includes(tab)) {
      // ?nueva=1 (lo manda el registro) abre directo el formulario de dirección.
      if (tab === "direcciones" && params.get("nueva") === "1") {
        setActive("agregar-direccion");
        const url = new URL(window.location.href);
        url.searchParams.delete("nueva");
        window.history.replaceState(null, "", url.pathname + url.search);
      } else {
        setActive(tab);
      }
    }
  }, []);

  const renderSection = () => {
    switch (active) {
      case "perfil":
        return <Perfil onNavigate={setActive} />;
      case "pedidos":
        return <Pedidos />;
      case "historial":
        return <Historial />;
      // "agregar-direccion" lo usa el perfil para abrir directo el formulario.
      case "agregar-direccion":
        return <MisDirecciones startAdding />;
      case "direcciones":
        return <MisDirecciones />;
      case "reportar":
        return <ReportarProblema onNavigate={setActive} />;
      case "mis-reportes":
        return <MisReportes onNavigate={setActive} />;
      default:
        return <Perfil onNavigate={setActive} />;
    }
  };

  const titleMap: Record<string, { title: string; subtitle: string }> = {
    perfil: { title: "Mi Perfil", subtitle: "Información de tu cuenta" },
    pedidos: {
      title: "Mis Pedidos",
      subtitle: "Seguimiento de tus pedidos activos",
    },
    historial: { title: "Historial", subtitle: "Todos tus pedidos anteriores" },
    "agregar-direccion": {
      title: "Mis Direcciones",
      subtitle: "Agrega, edita o elige tu dirección predeterminada",
    },
    direcciones: {
      title: "Mis Direcciones",
      subtitle: "Agrega, edita o elige tu dirección predeterminada",
    },
    reportar: {
      title: "Reportar un Problema",
      subtitle: "Avísanos si algo salió mal con tu pedido o la web",
    },
    "mis-reportes": {
      title: "Mis Reportes",
      subtitle: "Estado y respuestas de tus reportes",
    },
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

      <div className="flex-1 xl:ml-64 min-h-screen">
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gray-200 px-6 py-4 md:px-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="xl:hidden text-gray-600 hover:text-black transition-colors"
              aria-label="Abrir menú de navegación"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-black uppercase tracking-tight">
                {title}
              </h1>
              <p className="text-xs md:text-sm text-gray-500 font-semibold tracking-wide">
                {subtitle}
              </p>
            </div>
          </div>
        </header>

        <div className="p-6 md:p-10">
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
