import { motion } from "framer-motion";
import { useState, useEffect } from "react";

type MonthlySale = { month: string; total: number };
type CategorySale = { category: string; total: number };
type OrderStatus = { status: string; count: number };
type ClientMonth = { month: string; count: number };
type TopProduct = { name: string; quantity: number; total: number };
type Summary = { totalSales: number; totalOrders: number; totalClients: number; totalProducts: number };

type StatsData = {
  monthlySales: MonthlySale[];
  salesByCategory: CategorySale[];
  ordersByStatus: OrderStatus[];
  clientsPerMonth: ClientMonth[];
  topProducts: TopProduct[];
  summary: Summary;
};

const barColors = ["#dc2626", "#f97316", "#fbbf24", "#922b21", "#6b7280", "#059669", "#2563eb"];

const statusLabels: Record<string, string> = {
  Recibida: "Recibida",
  "En Preparacion": "En Preparación",
  Lista: "Lista",
  Enviada: "Enviada",
  "En Camino": "En Camino",
  Entregada: "Entregada",
  Cancelada: "Cancelada",
};

const statusColors: Record<string, string> = {
  Recibida: "#d97706",
  "En Preparacion": "#0284c7",
  Lista: "#2563eb",
  Enviada: "#9333ea",
  "En Camino": "#4f46e5",
  Entregada: "#059669",
  Cancelada: "#dc2626",
};

export default function Graficas() {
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
        <p className="text-sm font-bold text-gray-400">Cargando estadísticas...</p>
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

  const { monthlySales, salesByCategory, ordersByStatus, clientsPerMonth, topProducts, summary } = data;

  const maxMonthlySales = Math.max(...monthlySales.map((m) => m.total), 1);
  const maxCategorySales = Math.max(...salesByCategory.map((c) => c.total), 1);
  const maxClients = Math.max(...clientsPerMonth.map((c) => c.count), 1);
  const totalOrdersForDonut = ordersByStatus.reduce((sum, s) => sum + s.count, 0);

  let donutAccum = 0;
  const donutSegments = ordersByStatus.map((s) => {
    const pct = totalOrdersForDonut > 0 ? (s.count / totalOrdersForDonut) * 100 : 0;
    const offset = donutAccum;
    donutAccum += pct;
    return { ...s, pct, offset };
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Ventas del Año", value: `$${summary.totalSales.toFixed(2)}`, color: "bg-emerald-500" },
          { label: "Pedidos del Año", value: summary.totalOrders.toString(), color: "bg-blue-500" },
          { label: "Clientes Nuevos", value: summary.totalClients.toString(), color: "bg-purple-500" },
          { label: "Productos", value: summary.totalProducts.toString(), color: "bg-amber-500" },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-5"
          >
            <div className={`w-9 h-9 rounded-xl ${card.color} flex items-center justify-center mb-3`}>
              <span className="text-white font-black text-xs">{card.label.charAt(0)}</span>
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{card.label}</p>
            <p className="text-lg font-black text-black">{card.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Sales */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6 lg:col-span-2"
        >
          <h3 className="text-sm font-black text-black uppercase tracking-wider mb-6">Ventas Mensuales del Año</h3>
          <div className="flex items-end justify-between gap-1.5 sm:gap-3 h-52">
            {monthlySales.map((m, i) => {
              const heightPct = (m.total / maxMonthlySales) * 100;
              return (
                <div key={m.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[10px] font-black text-gray-500">${m.total.toFixed(0)}</span>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(heightPct, 4)}%` }}
                    transition={{ duration: 0.5, ease: "easeOut", delay: i * 0.05 }}
                    className="w-full max-w-[48px] rounded-t-md"
                    style={{ backgroundColor: barColors[i % barColors.length] }}
                  />
                  <span className="text-[9px] font-bold text-gray-400 uppercase">{m.month}</span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Sales by Category */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6"
        >
          <h3 className="text-sm font-black text-black uppercase tracking-wider mb-6">Ventas por Categoría</h3>
          <div className="flex items-end justify-between gap-1.5 sm:gap-3 h-52">
            {salesByCategory.map((c, i) => {
              const heightPct = (c.total / maxCategorySales) * 100;
              return (
                <div key={c.category} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[10px] font-black text-gray-500">${c.total.toFixed(0)}</span>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(heightPct, 4)}%` }}
                    transition={{ duration: 0.5, ease: "easeOut", delay: i * 0.08 }}
                    className="w-full max-w-[48px] rounded-t-md"
                    style={{ backgroundColor: barColors[i % barColors.length] }}
                  />
                  <span className="text-[9px] font-bold text-gray-400 uppercase leading-tight text-center">{c.category}</span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Clients per Month */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6"
        >
          <h3 className="text-sm font-black text-black uppercase tracking-wider mb-6">Clientes Registrados por Mes</h3>
          <div className="flex items-end justify-between gap-1.5 sm:gap-3 h-52">
            {clientsPerMonth.map((c, i) => {
              const heightPct = (c.count / maxClients) * 100;
              return (
                <div key={c.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[10px] font-black text-gray-500">{c.count}</span>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(heightPct, 4)}%` }}
                    transition={{ duration: 0.5, ease: "easeOut", delay: i * 0.05 }}
                    className="w-full max-w-[48px] rounded-t-md bg-purple-500"
                  />
                  <span className="text-[9px] font-bold text-gray-400 uppercase">{c.month}</span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6"
        >
          <h3 className="text-sm font-black text-black uppercase tracking-wider mb-6">Top Productos más Vendidos</h3>
          <div className="space-y-4">
            {topProducts.map((p, i) => {
              const maxQty = Math.max(...topProducts.map((x) => x.quantity), 1);
              const barWidth = (p.quantity / maxQty) * 100;
              return (
                <div key={p.name}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-black text-gray-400">#{i + 1}</span>
                      <span className="text-xs font-bold text-gray-700">{p.name}</span>
                    </div>
                    <span className="text-xs font-black text-gray-500">{p.quantity} vendidos</span>
                  </div>
                  <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${barWidth}%` }}
                      transition={{ duration: 0.6, ease: "easeOut", delay: i * 0.1 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: barColors[i % barColors.length] }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Orders by Status (Donut) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.25 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6"
        >
          <h3 className="text-sm font-black text-black uppercase tracking-wider mb-6">Pedidos por Estado</h3>
          <div className="flex flex-col sm:flex-row items-center gap-8 justify-center">
            <div className="relative w-48 h-48">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f3f4f6" strokeWidth="3" />
                {donutSegments.map((s, i) => {
                  const circumference = 100;
                  const dashLength = (s.pct / 100) * circumference;
                  return (
                    <motion.circle
                      key={s.status}
                      cx="18" cy="18" r="15.9" fill="none" strokeWidth="3"
                      strokeDasharray={circumference.toString()}
                      strokeLinecap="round"
                      initial={{ strokeDashoffset: circumference }}
                      animate={{ strokeDashoffset: circumference - donutSegments.slice(0, i + 1).reduce((sum, seg) => sum + (seg.pct / 100) * circumference, 0) }}
                      transition={{ duration: 0.8, ease: "easeOut", delay: i * 0.15 }}
                      style={{ stroke: statusColors[s.status] || "#6b7280" }}
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-2xl font-black text-black">{totalOrdersForDonut}</span>
                <span className="text-[9px] font-bold text-gray-400 uppercase">Total</span>
              </div>
            </div>
            <div className="space-y-2">
              {ordersByStatus.map((s) => (
                <div key={s.status} className="flex items-center gap-3">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: statusColors[s.status] || "#6b7280" }} />
                  <span className="text-sm font-bold text-gray-600">{statusLabels[s.status] || s.status}</span>
                  <span className="text-sm font-black text-black ml-auto">{s.count}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
