import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar from "./Sidebar";
import Pedidos, { type Order } from "./Pedidos";
import StatusTabs, { completedStatusFilters } from "./StatusTabs";
import Completados from "./Completados";
import Perfil from "../DashboardPage/Perfil";

export const WaitressPanel = ({ initialTab = "pedidos" }: { initialTab?: string }) => {
  const [active, setActive] = useState(initialTab);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("Recibida");

  const [completedOrders, setCompletedOrders] = useState<Order[]>([]);
  const [completedLoading, setCompletedLoading] = useState(true);
  const [completedFilter, setCompletedFilter] = useState("Entregada");
  const [fecha, setFecha] = useState(() => new Date().toLocaleDateString("en-CA"));
  const [completedFecha, setCompletedFecha] = useState(() => new Date().toLocaleDateString("en-CA"));

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/orders", {
        credentials: "include",
      });
      const json = await res.json();
      if (json.success) setOrders(json.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompletedOrders = async () => {
    try {
      const res = await fetch("/api/orders", {
        credentials: "include",
      });
      const json = await res.json();
      if (json.success) {
        setCompletedOrders(
          json.data.filter(
            (o: Order) => o.estadoOrden === "Entregada" || o.estadoOrden === "Cancelada",
          ),
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCompletedLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchCompletedOrders();
    const interval = setInterval(fetchOrders, 15000);
    return () => clearInterval(interval);
  }, []);

  const renderSection = () => {
    switch (active) {
      case "pedidos":
        return (
          <Pedidos
            orders={orders}
            loading={loading}
            filter={filter}
            onFilterChange={setFilter}
            onOrdersChange={setOrders}
            fecha={fecha}
            onFechaChange={setFecha}
          />
        );
      case "completados":
        return (
          <Completados
            orders={completedOrders}
            loading={completedLoading}
            filter={completedFilter}
            onFilterChange={setCompletedFilter}
            onOrdersChange={setCompletedOrders}
            fecha={completedFecha}
            onFechaChange={setCompletedFecha}
          />
        );
      case "perfil":
        return <Perfil />;
      default:
        return (
          <Pedidos
            orders={orders}
            loading={loading}
            filter={filter}
            onFilterChange={setFilter}
            onOrdersChange={setOrders}
            fecha={fecha}
            onFechaChange={setFecha}
          />
        );
    }
  };

  const titleMap: Record<string, { title: string; subtitle: string }> = {
    pedidos: { title: "Pedidos", subtitle: "Administración de pedidos activos" },
    completados: { title: "Completados", subtitle: "Historial de pedidos entregados y cancelados" },
    perfil: { title: "Mi Perfil", subtitle: "Información de tu cuenta" },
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

      <div className="flex-1 min-w-0 xl:ml-64 min-h-screen">
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gray-200 px-4 py-3 sm:px-6 sm:py-4 md:px-10">
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="xl:hidden text-gray-600 hover:text-black transition-colors"
              aria-label="Abrir menú de navegación"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="text-lg sm:text-xl md:text-2xl font-black text-black uppercase tracking-tight truncate">{title}</h1>
              {active === "pedidos" ? (
                <>
                  <p className="text-[10px] sm:text-xs md:text-sm text-gray-500 font-semibold tracking-wide truncate xl:hidden">
                    Total de pedidos: <span className="text-black font-black">{orders.length}</span>
                  </p>
                  <p className="text-[10px] sm:text-xs md:text-sm text-gray-500 font-semibold tracking-wide truncate hidden xl:block">{subtitle}</p>
                </>
              ) : active === "completados" ? (
                <>
                  <p className="text-[10px] sm:text-xs md:text-sm text-gray-500 font-semibold tracking-wide truncate xl:hidden">
                    Total de completados: <span className="text-black font-black">{completedOrders.length}</span>
                  </p>
                  <p className="text-[10px] sm:text-xs md:text-sm text-gray-500 font-semibold tracking-wide truncate hidden xl:block">{subtitle}</p>
                </>
              ) : (
                <p className="text-[10px] sm:text-xs md:text-sm text-gray-500 font-semibold tracking-wide truncate">{subtitle}</p>
              )}
            </div>
          </div>
          {active === "pedidos" && (
            <div className="mt-3 -mx-1 xl:hidden">
              <label className="flex items-center justify-between gap-2 px-1 mb-2 text-[10px] font-black uppercase tracking-wider text-gray-500">
                <span>Fecha de consulta</span>
                <input
                  type="date"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-white text-gray-700 border border-gray-200 text-[11px] font-bold focus:outline-none focus:border-brand-red"
                />
              </label>
              <StatusTabs filter={filter} onFilterChange={setFilter} />
            </div>
          )}
          {active === "completados" && (
            <div className="mt-3 -mx-1 xl:hidden">
              <label className="flex items-center justify-between gap-2 px-1 mb-2 text-[10px] font-black uppercase tracking-wider text-gray-500">
                <span>Fecha de consulta</span>
                <input
                  type="date"
                  value={completedFecha}
                  onChange={(e) => setCompletedFecha(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-white text-gray-700 border border-gray-200 text-[11px] font-bold focus:outline-none focus:border-brand-red"
                />
              </label>
              <StatusTabs
                filter={completedFilter}
                onFilterChange={setCompletedFilter}
                filters={completedStatusFilters}
              />
            </div>
          )}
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
