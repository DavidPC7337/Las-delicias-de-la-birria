import { motion } from "framer-motion";
import { useState, useEffect } from "react";

type MonthlySale = { month: string; total: number };
type TopProduct = { name: string; quantity: number; total: number };
type OrderStatus = { status: string; count: number };
type Summary = { totalSales: number; totalOrders: number; totalClients: number; totalProducts: number };

type StatsData = {
  monthlySales: MonthlySale[];
  ordersByStatus: OrderStatus[];
  topProducts: TopProduct[];
  summary: Summary;
};

const monthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

const statusColors: Record<string, string> = {
  Recibida: "#d97706",
  "En Preparacion": "#0284c7",
  Lista: "#2563eb",
  Enviada: "#9333ea",
  "En Camino": "#4f46e5",
  Entregada: "#059669",
  Cancelada: "#dc2626",
};

const statusLabels: Record<string, string> = {
  Recibida: "Recibida",
  "En Preparacion": "En Preparación",
  Lista: "Lista",
  Enviada: "Enviada",
  "En Camino": "En Camino",
  Entregada: "Entregada",
  Cancelada: "Cancelada",
};

const barColors = ["#dc2626", "#f97316", "#fbbf24", "#922b21", "#6b7280", "#059669", "#2563eb"];

export default function Resumen() {
  const [data, setData] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;
      try {
        const res = await fetch("/api/stats", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (json.success) setData(json.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
        <div className="w-10 h-10 border-2 border-brand-red border-t-transparent rounded-full animate-spin mx-auto mb-4" />
      </motion.div>
    );
  }

  if (!data) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
        <p className="text-sm font-bold text-gray-400">No hay datos disponibles</p>
      </motion.div>
    );
  }

  const { monthlySales, ordersByStatus, topProducts, summary } = data;

  const allMonths = monthNames.map((name, idx) => {
    const found = monthlySales.find((m) => {
      const mIdx = monthNames.findIndex((mn) => mn.toLowerCase() === m.month.toLowerCase());
      return mIdx === idx;
    });
    return { month: name, total: found?.total ?? 0 };
  });

  const maxSales = Math.max(...allMonths.map((m) => m.total), 1);
  const maxTopQty = Math.max(...topProducts.map((p) => p.quantity), 1);

  const enabledStatuses = ordersByStatus.filter((s) => s.status !== "Cancelada");
  const totalActiveOrders = enabledStatuses.reduce((sum, s) => sum + s.count, 0);
  const pendingOrders = enabledStatuses
    .filter((s) => s.status !== "Entregada")
    .reduce((sum, s) => sum + s.count, 0);

  const summaryCards = [
    { label: "Ventas del Año", value: `$${summary.totalSales.toFixed(0)}`, sub: `${summary.totalOrders} pedidos`, color: "from-emerald-500 to-emerald-600" },
    { label: "Pedidos Activos", value: totalActiveOrders.toString(), sub: `${pendingOrders} pendientes`, color: "from-blue-500 to-blue-600" },
    { label: "Clientes Nuevos", value: summary.totalClients.toString(), sub: "este año", color: "from-purple-500 to-purple-600" },
    { label: "Productos", value: summary.totalProducts.toString(), sub: "en catálogo", color: "from-amber-500 to-amber-600" },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="bg-white rounded-2xl border border-gray-200/60 p-5"
          >
            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-3 shadow-sm`}>
              <span className="text-white font-black text-xs">{card.label.charAt(0)}</span>
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">{card.label}</p>
            <p className="text-xl md:text-2xl font-black text-black">{card.value}</p>
            <p className="text-[11px] font-semibold text-gray-500 mt-0.5">{card.sub}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="lg:col-span-4 bg-white rounded-2xl border border-gray-200/60 p-6"
        >
          <h3 className="text-sm font-black text-black uppercase tracking-wider mb-6">Ventas Mensuales</h3>
          <div className="flex items-end justify-between gap-1.5 sm:gap-2 h-48">
            {allMonths.map((m, i) => {
              const heightPct = maxSales > 0 ? (m.total / maxSales) * 100 : 0;
              return (
                <div key={m.month} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  {m.total > 0 && (
                    <span className="text-[9px] font-black text-gray-500">${m.total.toFixed(0)}</span>
                  )}
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(heightPct, m.total > 0 ? 4 : 0)}%` }}
                    transition={{ duration: 0.5, ease: "easeOut", delay: i * 0.03 }}
                    className="w-full rounded-t-md"
                    style={{ backgroundColor: barColors[i % barColors.length], opacity: m.total > 0 ? 1 : 0.15 }}
                  />
                  <span className="text-[8px] font-bold text-gray-400 uppercase">{m.month}</span>
                </div>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-3 bg-white rounded-2xl border border-gray-200/60 p-6"
        >
          <h3 className="text-sm font-black text-black uppercase tracking-wider mb-6">Pedidos por Estado</h3>
          <div className="space-y-3">
            {ordersByStatus.map((s, i) => {
              const total = ordersByStatus.reduce((sum, o) => sum + o.count, 0);
              const pct = total > 0 ? (s.count / total) * 100 : 0;
              return (
                <div key={s.status}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: statusColors[s.status] || "#6b7280" }} />
                      <span className="text-xs font-bold text-gray-600">{statusLabels[s.status] || s.status}</span>
                    </div>
                    <span className="text-xs font-black text-gray-500">{s.count}</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, ease: "easeOut", delay: i * 0.08 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: statusColors[s.status] || "#6b7280" }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="bg-white rounded-2xl border border-gray-200/60 p-6"
      >
        <h3 className="text-sm font-black text-black uppercase tracking-wider mb-6">Top Productos más Vendidos</h3>
        {topProducts.length === 0 ? (
          <p className="text-sm font-bold text-gray-400 text-center py-8">Sin ventas registradas</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {topProducts.map((p, i) => {
              const barWidth = (p.quantity / maxTopQty) * 100;
              return (
                <div key={p.name} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black text-white" style={{ backgroundColor: barColors[i % barColors.length] }}>
                      {i + 1}
                    </span>
                    <span className="text-xs font-bold text-black truncate">{p.name}</span>
                  </div>
                  <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden mb-2">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${barWidth}%` }}
                      transition={{ duration: 0.6, ease: "easeOut", delay: i * 0.08 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: barColors[i % barColors.length] }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-gray-500">{p.quantity} vendidos</span>
                    <span className="font-black text-black">${p.total.toFixed(0)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
