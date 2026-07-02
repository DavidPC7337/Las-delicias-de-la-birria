import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

type OrderDetailTopping = {
  idDetalle: number;
  idTopping: number;
  nombreTopping: string;
  precioExtra: string;
  cantidad: number;
  subtotal: string;
};

type OrderDetail = {
  idDetalle: number;
  idProducto: number | null;
  nombreProducto: string | null;
  idCombo: number | null;
  nombreCombo: string | null;
  idTopping: number | null;
  nombreTopping: string | null;
  cantidad: number;
  precioUnitario: string;
  subtotal: string;
  toppings: OrderDetailTopping[];
};

type Order = {
  id: number;
  idCliente: number;
  nombreCliente: string;
  idSucursal: number;
  nombreSucursal: string;
  subtotal: string;
  descuento: string;
  total: string;
  tipoEntrega: string;
  estadoOrden: string;
  numeroComensales: number;
  detalles: OrderDetail[];
  createDate: string;
  idDireccion: number | null;
  direccionCalle: string | null;
  direccionNumeroExterior: string | null;
  direccionNumeroInterior: string | null;
  direccionColonia: string | null;
  direccionCodigoPostal: string | null;
  direccionAlias: string | null;
};

const estadoStyles: Record<string, string> = {
  Recibida: "text-amber-600 bg-amber-50 border-amber-200",
  "En Preparacion": "text-sky-600 bg-sky-50 border-sky-200",
  Lista: "text-blue-600 bg-blue-50 border-blue-200",
  Enviada: "text-purple-600 bg-purple-50 border-purple-200",
  "En Camino": "text-indigo-600 bg-indigo-50 border-indigo-200",
  Entregada: "text-emerald-600 bg-emerald-50 border-emerald-200",
  Cancelada: "text-red-600 bg-red-50 border-red-200",
};

const estadoLabels: Record<string, string> = {
  Recibida: "Recibida",
  "En Preparacion": "En Preparación",
  Lista: "Lista",
  Enviada: "Enviada",
  "En Camino": "En Camino",
  Entregada: "Entregada",
  Cancelada: "Cancelada",
};

const statusFilters = [
  { key: "todos", label: "Todos" },
  { key: "Recibida", label: "Recibidas" },
  { key: "En Preparacion", label: "Preparación" },
  { key: "Lista", label: "Listas" },
  { key: "Enviada", label: "Enviadas" },
  { key: "Entregada", label: "Entregadas" },
  { key: "Cancelada", label: "Canceladas" },
];

const nextStatus: Record<string, string | null> = {
  Recibida: "En Preparacion",
  "En Preparacion": "Lista",
  Lista: "Enviada",
  Enviada: "Entregada",
};

export default function Pedidos() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [filter, setFilter] = useState("todos");
  const [updating, setUpdating] = useState<number | null>(null);

  const fetchOrders = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch("/api/orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) setOrders(json.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filteredOrders =
    filter === "todos"
      ? orders
      : orders.filter((o) => o.estadoOrden === filter);

  const updateStatus = async (orderId: number, newStatus: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    setUpdating(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ estadoOrden: newStatus }),
      });
      const json = await res.json();
      if (json.success) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, estadoOrden: newStatus } : o)),
        );
        if (selectedOrder?.id === orderId) {
          setSelectedOrder((prev) => prev ? { ...prev, estadoOrden: newStatus } : null);
        }
      }
    } catch (err) {
      console.error("Error al actualizar estado:", err);
    } finally {
      setUpdating(null);
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("es-MX", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
        <div className="w-10 h-10 border-2 border-brand-red border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm font-bold text-gray-400">Cargando pedidos...</p>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
      <p className="text-sm text-gray-500 font-semibold">
        Total de pedidos: <span className="text-black font-black">{orders.length}</span>
      </p>

      {/* Status filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
        {statusFilters.map((s) => (
          <button
            key={s.key}
            onClick={() => setFilter(s.key)}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
              filter === s.key
                ? "bg-brand-red text-white shadow-lg shadow-brand-red/20"
                : "bg-white text-gray-500 border border-gray-200 hover:border-gray-300"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-12 text-center">
          <svg className="w-16 h-16 text-gray-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
          </svg>
          <p className="text-sm font-bold text-gray-400">No hay pedidos {filter !== "todos" ? estadoLabels[filter]?.toLowerCase() : ""}</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredOrders.map((order) => (
            <motion.div
              key={order.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-5"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0`}>
                    <span className="text-sm font-black text-gray-500">#{order.id}</span>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-400">
                      {formatDate(order.createDate)}
                    </p>
                    <p className="text-[10px] font-semibold text-gray-500">
                      {order.nombreCliente || `Cliente #${order.idCliente}`}
                    </p>
                  </div>
                </div>
                <span
                  className={`inline-flex px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-full border ${
                    estadoStyles[order.estadoOrden] ?? "text-gray-600 bg-gray-100 border-gray-200"
                  }`}
                >
                  {estadoLabels[order.estadoOrden] ?? order.estadoOrden}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 mb-3">
                <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                  {order.tipoEntrega === "Domicilio" ? "A Domicilio" : "Para Llevar"}
                </span>
                <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                  {order.detalles.length} artículo{order.detalles.length !== 1 ? "s" : ""}
                </span>
              </div>

              <div className="space-y-1 mb-3">
                {order.detalles.slice(0, 3).map((det) => (
                  <p key={det.idDetalle} className="text-xs text-gray-600 font-semibold flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-gray-300 flex-shrink-0" />
                    {det.cantidad}x {det.nombreProducto ?? det.nombreCombo}
                  </p>
                ))}
                {order.detalles.length > 3 && (
                  <p className="text-xs text-gray-400 font-semibold ml-3">
                    +{order.detalles.length - 3} más
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <span className="text-base font-black text-black">
                  ${parseFloat(order.total).toFixed(2)}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedOrder(order)}
                    className="px-4 py-2 rounded-xl border-2 border-gray-200 text-[10px] font-black uppercase text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    Detalle
                  </button>
                  {nextStatus[order.estadoOrden] && (
                    <button
                      onClick={() => updateStatus(order.id, nextStatus[order.estadoOrden]!)}
                      disabled={updating === order.id}
                      className="px-4 py-2 rounded-xl bg-brand-red text-[10px] font-black uppercase text-white hover:bg-red-700 transition-colors disabled:opacity-50"
                    >
                      {updating === order.id ? "..." : `→ ${estadoLabels[nextStatus[order.estadoOrden]!]}`}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Detail modal */}
      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedOrder(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 30 }}
              transition={{ type: "spring", duration: 0.5 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-200/60 overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="absolute top-0 right-0 w-72 h-72 bg-brand-red/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />

              <div className="relative px-6 pt-6 pb-3 border-b border-gray-100">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-black text-black uppercase tracking-tight">
                      Pedido #{selectedOrder.id}
                    </h3>
                    <p className="text-xs font-semibold text-gray-400 mt-0.5">
                      {formatDate(selectedOrder.createDate)}
                    </p>
                    <p className="text-xs font-semibold text-gray-500 mt-0.5">
                      {selectedOrder.nombreCliente || `Cliente #${selectedOrder.idCliente}`}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-all flex-shrink-0"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <span className={`inline-flex px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-full border ${estadoStyles[selectedOrder.estadoOrden]}`}>
                    {estadoLabels[selectedOrder.estadoOrden]}
                  </span>
                  <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                    {selectedOrder.tipoEntrega === "Domicilio" ? "A Domicilio" : "Para Llevar"}
                  </span>
                </div>

                {selectedOrder.tipoEntrega === "Domicilio" && selectedOrder.direccionCalle && (
                  <div className="mt-3 p-3 rounded-xl bg-indigo-50/80 border border-indigo-100">
                    <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider mb-1">Dirección</p>
                    <p className="text-sm font-bold text-gray-800">
                      {selectedOrder.direccionCalle} #{selectedOrder.direccionNumeroExterior}
                      {selectedOrder.direccionNumeroInterior && ` Int. ${selectedOrder.direccionNumeroInterior}`}
                    </p>
                    <p className="text-xs font-semibold text-gray-500">
                      {selectedOrder.direccionColonia}{selectedOrder.direccionCodigoPostal && `, CP ${selectedOrder.direccionCodigoPostal}`}
                    </p>
                  </div>
                )}
              </div>

              <div className="overflow-y-auto px-6 py-4 flex-1 space-y-3">
                {selectedOrder.detalles.map((det) => (
                  <div key={det.idDetalle} className="bg-gray-50 rounded-xl p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <span className="text-lg font-black text-brand-red leading-none mt-0.5">{det.cantidad}x</span>
                        <div>
                          <p className="text-sm font-black text-black">{det.nombreProducto ?? det.nombreCombo}</p>
                          <p className="text-[10px] font-semibold text-gray-400 mt-0.5">${parseFloat(det.precioUnitario).toFixed(2)} c/u</p>
                        </div>
                      </div>
                      <span className="text-sm font-black text-brand-red">${parseFloat(det.subtotal).toFixed(2)}</span>
                    </div>
                    {det.toppings.length > 0 && (
                      <div className="border-t border-gray-200 pt-2">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Extras</p>
                        {det.toppings.map((top) => (
                          <div key={top.idDetalle} className="flex items-center justify-between pl-2">
                            <p className="text-xs font-semibold text-gray-600">{top.nombreTopping}</p>
                            <span className="text-xs font-semibold text-gray-500">${parseFloat(top.subtotal).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 px-6 py-4 space-y-2 bg-gray-50/80">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-400 uppercase">Subtotal</span>
                  <span className="text-sm font-bold text-gray-600">${parseFloat(selectedOrder.subtotal).toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                  <span className="text-sm font-black text-black uppercase">Total</span>
                  <span className="text-lg font-black text-brand-red">${parseFloat(selectedOrder.total).toFixed(2)}</span>
                </div>
              </div>

              {/* Status update buttons in modal */}
              <div className="px-6 pb-4 pt-2 bg-gray-50/80 flex gap-2">
                {nextStatus[selectedOrder.estadoOrden] && (
                  <button
                    onClick={() => {
                      updateStatus(selectedOrder.id, nextStatus[selectedOrder.estadoOrden]!);
                      setSelectedOrder(null);
                    }}
                    disabled={updating === selectedOrder.id}
                    className="flex-1 py-3 rounded-xl bg-brand-red text-white text-sm font-black uppercase tracking-wider hover:bg-red-700 transition-colors disabled:opacity-50"
                  >
                    {updating === selectedOrder.id ? "..." : `Marcar como ${estadoLabels[nextStatus[selectedOrder.estadoOrden]!]}`}
                  </button>
                )}
                <button
                  onClick={() => setSelectedOrder(null)}
                  className={`${nextStatus[selectedOrder.estadoOrden] ? "flex-shrink-0 px-4" : "flex-1"} py-3 rounded-xl bg-gray-900 text-white text-sm font-black uppercase tracking-wider hover:bg-gray-800 transition-colors`}
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
