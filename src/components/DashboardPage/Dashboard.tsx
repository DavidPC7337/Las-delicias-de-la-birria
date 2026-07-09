import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar from "./Sidebar";
import Resumen from "./Resumen";
import Clientes from "./Clientes";
import Personal from "./Personal";
import Productos from "./Productos";
import Combos from "./Combos";
import Promociones from "./Promociones";
import Graficas from "./Graficas";
import Perfil from "./Perfil";
import ToppingGroups from "./ToppingGroups";
import Empresas from "./Empresas";

export const DashboardPage = () => {
  const [active, setActive] = useState("resumen");
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderSection = () => {
    switch (active) {
      case "resumen":
        return <Resumen />;
      case "clientes":
        return <Clientes />;
      case "personal":
        return <Personal />;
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
    perfil: {
      title: "Mi Perfil",
      subtitle: "Información de la cuenta",
    },
  };

  const { title, subtitle } = titleMap[active] ?? { title: "", subtitle: "" };

  return (
    <div className="flex min-h-screen bg-[#f1f1f1]">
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
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gray-200 px-6 py-4 md:px-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden text-gray-600 hover:text-black transition-colors"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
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
