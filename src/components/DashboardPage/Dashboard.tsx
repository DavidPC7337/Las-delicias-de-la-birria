import { useState, useEffect, useCallback, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar from "./Sidebar";

const Resumen = lazy(() => import("./Resumen"));
const Clientes = lazy(() => import("./Clientes"));
const Personal = lazy(() => import("./Personal"));
const Productos = lazy(() => import("./Productos"));
const Combos = lazy(() => import("./Combos"));
const Promociones = lazy(() => import("./Promociones"));
const Graficas = lazy(() => import("./Graficas"));
const Perfil = lazy(() => import("./Perfil"));
const ToppingGroups = lazy(() => import("./ToppingGroups"));
const Empresas = lazy(() => import("./Empresas"));
const Reportes = lazy(() => import("./Reportes"));

const SectionLoader = () => (
  <div className="flex items-center justify-center py-20">
    <div className="w-8 h-8 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
  </div>
);

export const DashboardPage = () => {
  const [active, setActive] = useState("resumen");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [reportesPendientes, setReportesPendientes] = useState(0);

  const fetchPendientes = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/reportes/pendientes", { credentials: "include" });
      const json = await res.json();
      if (json.success) setReportesPendientes(json.data.total);
    } catch {
      // El contador es informativo; si falla se deja el último valor.
    }
  }, []);

  useEffect(() => {
    fetchPendientes();
    const interval = setInterval(fetchPendientes, 60_000);
    return () => clearInterval(interval);
  }, [fetchPendientes]);

  const renderSection = () => {
    switch (active) {
      case "resumen":
        return <Resumen />;
      case "clientes":
        return <Clientes />;
      case "personal":
        return <Personal onNavigateResumen={() => setActive("resumen")} />;
      case "productos":
        return <Productos />;
      case "combos":
        return <Combos />;
      case "promociones":
        return <Promociones />;
      case "toppings":
        return <ToppingGroups />;
      case "empresas":
        return <Empresas />;
      case "graficas":
        return <Graficas />;
      case "reportes":
        return <Reportes onChanged={fetchPendientes} />;
      case "perfil":
        return <Perfil />;
      default:
        return <Resumen />;
    }
  };

  const titleMap: Record<string, { title: string; subtitle: string }> = {
    resumen: { title: "Resumen", subtitle: "Panorama general del negocio" },
    clientes: {
      title: "Clientes",
      subtitle: "Gestión de clientes registrados",
    },
    personal: {
      title: "Personal",
      subtitle: "Gestión de cuentas de empleados",
    },
    productos: {
      title: "Productos",
      subtitle: "Catálogo de productos disponibles",
    },
    combos: { title: "Combos", subtitle: "Paquetes y promociones especiales" },
    promociones: { title: "Promociones", subtitle: "Descuentos y ofertas especiales" },
    toppings: { title: "Toppings", subtitle: "Grupos y toppings para productos" },
    empresas: { title: "Empresas", subtitle: "Gestión de empresas y sucursales" },
    graficas: {
      title: "Gráficas",
      subtitle: "Estadísticas y visualización de datos",
    },
    reportes: {
      title: "Reportes",
      subtitle: "Problemas reportados por los clientes",
    },
    perfil: {
      title: "Mi Perfil",
      subtitle: "Información de la cuenta",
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
        reportesPendientes={reportesPendientes}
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
              <Suspense fallback={<SectionLoader />}>
                {renderSection()}
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
