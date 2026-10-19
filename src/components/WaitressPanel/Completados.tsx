import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import StatusTabs, { completedStatusFilters } from "./StatusTabs";
import ConfirmDialog from "../ConfirmDialog";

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
  estadoItem: string;
  tipoItem: string;
  toppings: OrderDetailTopping[];
};

export type Order = {
  id: number;
  idCliente: number;
  nombreCliente: string;
  preferenciasCliente: string | null;
  telefonoCliente: string;
  idSucursal: number;
  nombreSucursal: string;
  subtotal: string;
  descuento: string;
  total: string;
  tipoEntrega: string;
  estadoOrden: string;
  metodoPago: string | null;
  pagaCon: string | null;
  cambio: string | null;
  pagoVerificado: boolean;
  numeroComensales: number;
  detalles: OrderDetail[];
  createDate: string;
  fechaEstado: string;
  idDireccion: number | null;
  direccionCalle: string | null;
  direccionNumeroExterior: string | null;
  direccionNumeroInterior: string | null;
  direccionColonia: string | null;
  direccionCodigoPostal: string | null;
  direccionAlias: string | null;
};

const estadoStyles: Record<string, string> = {
  Entregada: "text-emerald-600 bg-emerald-50 border-emerald-200",
  Cancelada: "text-red-600 bg-red-50 border-red-200",
};

const estadoLabels: Record<string, string> = {
  Entregada: "Entregada",
  Cancelada: "Cancelada",
};

export default function Completados({
  orders,
  loading,
  filter,
  onFilterChange,
  onOrdersChange,
  fecha,
  onFechaChange,
}: {
  orders: Order[];
  loading: boolean;
  filter: string;
  onFilterChange: (key: string) => void;
  onOrdersChange: (orders: Order[]) => void;
  fecha: string;
  onFechaChange: (fecha: string) => void;
}) {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [cancelling, setCancelling] = useState<number | null>(null);
  const [pendingCancel, setPendingCancel] = useState<number | null>(null);

  const cancelOrder = async (orderId: number) => {
    setCancelling(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estadoOrden: "Cancelada" }),
      });
      const json = await res.json();
      if (json.success) {
        onOrdersChange(orders.map((o) => (o.id === orderId ? json.data : o)));
        setSelectedOrder((prev) => (prev && prev.id === orderId ? json.data : prev));
      }
    } catch (err) {
      console.error("Error al cancelar pedido:", err);
    } finally {
      setCancelling(null);
    }
  };

  const pendingOrder = orders.find((o) => o.id === pendingCancel);

  const confirmCancel = async () => {
    if (pendingCancel == null) return;
    try {
      await cancelOrder(pendingCancel);
      setPendingCancel(null);
    } catch (err) {
      console.error("Error al cancelar pedido:", err);
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (filter !== "todos" && o.estadoOrden !== filter) return false;
    const orderFecha = new Date(o.fechaEstado).toLocaleDateString("en-CA");
    return orderFecha === fecha;
  });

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
        <p className="text-sm font-bold text-gray-400">Cargando historial...</p>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
      <div className="hidden xl:block space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-500 font-semibold">
            Total de completados: <span className="text-black font-black">{filteredOrders.length}</span>
          </p>
          <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-gray-500">
            <span>Fecha</span>
            <input
              type="date"
              value={fecha}
              onChange={(e) => onFechaChange(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white text-gray-700 border border-gray-200 text-[11px] font-bold focus:outline-none focus:border-brand-red"
            />
          </label>
        </div>

        <StatusTabs filter={filter} onFilterChange={onFilterChange} filters={completedStatusFilters} />
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-8 md:p-12 text-center">
          <svg className="w-16 h-16 text-gray-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke-width={1} stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-sm font-bold text-gray-400">No hay pedidos completados</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
          {filteredOrders.map((order) => (
            <motion.div
              key={order.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-5 min-w-0"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-black text-gray-500">#{order.id}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-gray-400">
                      {formatDate(order.createDate)}
                    </p>
                    <p className="text-[10px] font-semibold text-gray-500 truncate">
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
                {order.detalles.slice(0, 4).map((det) => (
                  <p key={det.idDetalle} className={`text-xs text-gray-600 font-semibold flex items-center gap-1.5 ${det.estadoItem === "Cancelado" ? "text-red-400 line-through" : ""}`}>
                    <span className="w-1 h-1 rounded-full bg-gray-300 flex-shrink-0" />
                    <span className="truncate min-w-0">{det.cantidad}x {det.nombreProducto ?? det.nombreCombo}</span>
                  </p>
                ))}
                {order.detalles.length > 4 && (
                  <p className="text-xs text-gray-400 font-semibold ml-3">
                    +{order.detalles.length - 4} más
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-gray-100">
                <span className="text-base font-black text-black">
                  ${parseFloat(order.total).toFixed(2)}
                </span>
                <div className="flex items-center gap-2">
                  {order.estadoOrden === "Entregada" && (
                    <button
                      onClick={() => setPendingCancel(order.id)}
                      disabled={cancelling === order.id}
                      className="px-4 py-2 rounded-xl border-2 border-red-200 text-[10px] font-black uppercase text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                    >
                      {cancelling === order.id ? "..." : "Cancelar"}
                    </button>
                  )}
                  <button
                    onClick={() => setSelectedOrder(order)}
                    className="px-4 py-2 rounded-xl border-2 border-gray-200 text-[10px] font-black uppercase text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    Detalle
                  </button>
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
                    aria-label="Cerrar"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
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
                  <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                    {selectedOrder.numeroComensales} comensal{selectedOrder.numeroComensales !== 1 ? "es" : ""}
                  </span>
                </div>

                {selectedOrder.preferenciasCliente && (
                  <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200">
                    <p className="text-[10px] font-bold text-amber-700 uppercase tracking-wider mb-1">⚠️ Preferencias del cliente</p>
                    <p className="text-sm font-bold text-gray-800 break-words">{selectedOrder.preferenciasCliente}</p>
                  </div>
                )}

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
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <span className={`text-lg font-black leading-none mt-0.5 ${det.estadoItem === "Cancelado" ? "text-red-400" : "text-brand-red"}`}>{det.cantidad}x</span>
                        <div className="min-w-0">
                          <p className={`text-sm font-black break-words ${det.estadoItem === "Cancelado" ? "text-red-400 line-through" : "text-black"}`}>{det.nombreProducto ?? det.nombreCombo}</p>
                          <p className="text-[10px] font-semibold text-gray-400 mt-0.5">${parseFloat(det.precioUnitario).toFixed(2)} c/u</p>
                        </div>
                      </div>
                      <span className={`text-sm font-black ${det.estadoItem === "Cancelado" ? "text-gray-400" : "text-brand-red"}`}>${parseFloat(det.subtotal).toFixed(2)}</span>
                    </div>
                    {det.toppings.length > 0 && (
                      <div className="border-t border-gray-200 pt-2">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Extras</p>
                        {det.toppings.map((top) => (
                          <div key={top.idDetalle} className="flex items-center justify-between gap-2 pl-2">
                            <p className="text-xs font-semibold text-gray-600 truncate">{top.nombreTopping}</p>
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

              <div className="px-6 pb-4 pt-2 bg-gray-50/80 flex flex-col sm:flex-row gap-2">
                {selectedOrder.estadoOrden === "Entregada" && (
                  <button
                    onClick={() => setPendingCancel(selectedOrder.id)}
                    disabled={cancelling === selectedOrder.id}
                    className="flex-shrink-0 px-4 py-3 rounded-xl border-2 border-red-200 text-red-600 text-sm font-black uppercase tracking-wider hover:bg-red-50 transition-colors disabled:opacity-50"
                  >
                    {cancelling === selectedOrder.id ? "..." : "Cancelar pedido"}
                  </button>
                )}
                <button
                  onClick={() => setSelectedOrder(null)}
                  className={`${selectedOrder.estadoOrden === "Entregada" ? "flex-1" : "w-full"} py-3 rounded-xl bg-gray-900 text-white text-sm font-black uppercase tracking-wider hover:bg-gray-800 transition-colors`}
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={pendingCancel !== null}
        title="Cancelar pedido"
        message={
          pendingOrder
            ? `¿Seguro que deseas cancelar el pedido #${pendingOrder.id} de ${pendingOrder.nombreCliente}? Esta acción no se puede deshacer.`
            : ""
        }
        confirmLabel="Sí, cancelar pedido"
        loading={cancelling !== null}
        onConfirm={confirmCancel}
        onClose={() => setPendingCancel(null)}
      />
    </motion.div>
  );
}
