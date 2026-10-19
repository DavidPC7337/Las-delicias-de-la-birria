import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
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

type Order = {
  id: number;
  idCliente: number;
  nombreCliente: string;
  preferenciasCliente: string | null;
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
};

const itemEstadoStyles: Record<string, string> = {
  Pendiente: "border-l-4 border-l-amber-400 bg-amber-50/50",
  "En Preparacion": "border-l-4 border-l-sky-400 bg-sky-50/50",
  Listo: "border-l-4 border-l-emerald-400 bg-emerald-50/50",
  Cancelado: "border-l-4 border-l-red-400 bg-red-50/50",
};

const itemEstadoLabels: Record<string, string> = {
  Pendiente: "Pendiente",
  "En Preparacion": "En Preparación",
  Listo: "Listo",
  Cancelado: "Cancelado",
};

const estadoBadge: Record<string, string> = {
  Pendiente: "text-amber-700 bg-amber-100",
  "En Preparacion": "text-sky-700 bg-sky-100",
  Listo: "text-emerald-700 bg-emerald-100",
  Cancelado: "text-red-700 bg-red-100",
};

const activePadres = (order: Order) =>
  order.detalles.filter((d) => !d.idTopping && d.estadoItem !== "Cancelado");
const listosPadres = (order: Order) =>
  activePadres(order).filter((d) => d.estadoItem === "Listo");

export default function CocinaPanel({ tipo }: { tipo: "comida" | "bebida" }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [pendingCancel, setPendingCancel] = useState<
    | { type: "order"; orderId: number }
    | { type: "item"; orderId: number; detalleId: number }
    | null
  >(null);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/orders", { credentials: "include" });
      const json = await res.json();
      if (json.success) setOrders(json.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const updateItemStatus = async (detalleId: number, newStatus: string) => {
    setUpdating(detalleId);
    try {
      const res = await fetch(`/api/orders/0/items/${detalleId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estadoItem: newStatus }),
      });
      const json = await res.json();
      if (json.success) {
        setOrders((prev) =>
          prev.map((o) => ({
            ...o,
            detalles: o.detalles.map((d) =>
              d.idDetalle === detalleId ? { ...d, estadoItem: newStatus } : d,
            ),
          })),
        );
      }
    } catch (err) {
      console.error("Error al actualizar item:", err);
    } finally {
      setUpdating(null);
    }
  };

  const cancelOrder = async (orderId: number) => {
    setCancelling(`order-${orderId}`);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estadoOrden: "Cancelada" }),
      });
      const json = await res.json();
      if (json.success) {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? json.data : o)));
        setSelectedOrder((prev) => (prev && prev.id === orderId ? json.data : prev));
      }
    } catch (err) {
      console.error("Error al cancelar pedido:", err);
    } finally {
      setCancelling(null);
    }
  };

  const cancelItem = async (orderId: number, detalleId: number) => {
    setCancelling(`item-${detalleId}`);
    try {
      const res = await fetch(`/api/orders/${orderId}/items/${detalleId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json();
      if (json.success) {
        setOrders((prev) => prev.map((o) => (o.id === json.data.id ? json.data : o)));
        setSelectedOrder((prev) => (prev && prev.id === json.data.id ? json.data : prev));
      }
    } catch (err) {
      console.error("Error al cancelar alimento:", err);
    } finally {
      setCancelling(null);
    }
  };

  const pendingOrder =
    pendingCancel?.type === "order"
      ? orders.find((o) => o.id === pendingCancel.orderId)
      : undefined;
  const pendingDetalle =
    pendingCancel?.type === "item"
      ? orders
          .find((o) => o.id === pendingCancel.orderId)
          ?.detalles.find((d) => d.idDetalle === pendingCancel.detalleId)
      : undefined;

  const confirmCancel = async () => {
    if (!pendingCancel) return;
    try {
      if (pendingCancel.type === "order") {
        await cancelOrder(pendingCancel.orderId);
      } else {
        await cancelItem(pendingCancel.orderId, pendingCancel.detalleId);
      }
      setPendingCancel(null);
    } catch (err) {
      console.error("Error al cancelar:", err);
    }
  };

  const relevantOrders = orders.filter((o) => {
    if (!["En Preparacion", "Lista"].includes(o.estadoOrden)) return false;
    const items = o.detalles.filter((d) => d.tipoItem === tipo && !d.idTopping);
    return items.some(
      (d) => d.estadoItem === "Pendiente" || d.estadoItem === "En Preparacion",
    );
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
        <p className="text-sm font-bold text-gray-500">Cargando pedidos...</p>
      </motion.div>
    );
  }

  const tipoNombre = tipo === "comida" ? "Comida" : "Bebidas";
  const totals = relevantOrders.reduce(
    (acc, o) => {
      const items = o.detalles.filter((d) => d.tipoItem === tipo && !d.idTopping && d.estadoItem !== "Cancelado");
      return {
        pendientes: acc.pendientes + items.filter((d) => d.estadoItem === "Pendiente").length,
        preparando: acc.preparando + items.filter((d) => d.estadoItem === "En Preparacion").length,
      };
    },
    { pendientes: 0, preparando: 0 },
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
      {/* Summary bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-white rounded-xl border border-gray-200/60 px-4 py-2 flex items-center justify-between">
          <p className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">Pendientes</p>
          <p className="text-lg font-black text-amber-600">{totals.pendientes}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200/60 px-4 py-2 flex items-center justify-between">
          <p className="text-[10px] font-bold text-sky-600 uppercase tracking-wider">En Preparación</p>
          <p className="text-lg font-black text-sky-600">{totals.preparando}</p>
        </div>
      </div>

      {relevantOrders.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-8 md:p-12 text-center">
          <svg className="w-16 h-16 text-gray-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke-width={1} stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-sm font-bold text-gray-500">No hay pedidos de {tipoNombre.toLowerCase()} por preparar</p>
          <p className="text-xs font-semibold text-gray-500 mt-1">Los nuevos pedidos aparecerán automáticamente</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
          {relevantOrders.map((order) => {
            const relevantItems = order.detalles.filter(
              (d) => d.tipoItem === tipo && !d.idTopping,
            );
            if (relevantItems.length === 0) return null;

            return (
              <motion.div
                key={order.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => setSelectedOrder(order)}
                className="bg-white rounded-2xl shadow-xl border border-gray-200/60 overflow-hidden cursor-pointer hover:border-gray-300 transition-colors min-w-0"
              >
                {/* Order header */}
                <div className="flex items-center justify-between px-3 sm:px-5 py-3 sm:py-4 border-b border-gray-100">
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-brand-red flex items-center justify-center flex-shrink-0">
                      <span className="text-sm font-black text-white">#{order.id}</span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-500">
                        {formatDate(order.createDate)}
                      </p>
                      <p className="text-sm font-bold text-black">
                        {order.nombreCliente || `Cliente #${order.idCliente}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap justify-end" onClick={(e) => e.stopPropagation()}>
                    <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                      {order.tipoEntrega === "Domicilio" ? "A Domicilio" : "Para Llevar"}
                    </span>
                    <button
                      onClick={() => setPendingCancel({ type: "order", orderId: order.id })}
                      disabled={cancelling === `order-${order.id}`}
                      className="px-3 py-1.5 rounded-xl border-2 border-red-200 text-[10px] font-black uppercase text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                    >
                      {cancelling === `order-${order.id}` ? "..." : "Cancelar pedido"}
                    </button>
                    <span className={`inline-flex px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-full ${
                      order.estadoOrden === "En Preparacion"
                        ? "text-sky-700 bg-sky-100"
                        : "text-blue-700 bg-blue-100"
                    }`}>
                      {order.estadoOrden === "En Preparacion" ? "En Preparación" : order.estadoOrden}
                    </span>
                  </div>
                </div>

                {/* Items */}
                <div className="px-3 sm:px-5 py-3 space-y-2">
                  {relevantItems.map((det) => {
                    const nextStatus: Record<string, string | null> = {
                      Pendiente: "En Preparacion",
                      "En Preparacion": "Listo",
                    };
                    const next = nextStatus[det.estadoItem];

                    return (
                      <div
                        key={det.idDetalle}
                        className={`flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between bg-gray-50 rounded-xl px-4 py-3 ${itemEstadoStyles[det.estadoItem] ?? ""}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-base font-black text-gray-700 flex-shrink-0">
                            {det.cantidad}x
                          </span>
                          <div className="min-w-0">
                            <p className={`text-sm font-bold truncate ${det.estadoItem === "Cancelado" ? "text-red-400 line-through" : "text-black"}`}>
                              {det.nombreProducto ?? det.nombreCombo ?? "Producto"}
                            </p>
                            <span
                              className={`inline-flex mt-1 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider rounded-full ${
                                estadoBadge[det.estadoItem] ?? "text-gray-600 bg-gray-200"
                              }`}
                            >
                              {itemEstadoLabels[det.estadoItem] ?? det.estadoItem}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                          {det.estadoItem !== "Cancelado" && (
                            <button
                              onClick={(e) => { e.stopPropagation(); setPendingCancel({ type: "item", orderId: order.id, detalleId: det.idDetalle }); }}
                              disabled={cancelling === `item-${det.idDetalle}`}
                              className="w-full sm:w-auto flex-shrink-0 px-4 py-2 rounded-xl border-2 border-red-200 text-[10px] font-black uppercase text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                            >
                              {cancelling === `item-${det.idDetalle}` ? "..." : "Cancelar"}
                            </button>
                          )}
                          {next && (
                            <button
                              onClick={(e) => { e.stopPropagation(); updateItemStatus(det.idDetalle, next); }}
                              disabled={updating === det.idDetalle}
                              className="w-full sm:w-auto flex-shrink-0 px-4 py-2 rounded-xl bg-brand-red text-[10px] font-black uppercase text-white hover:bg-red-700 transition-colors disabled:opacity-50 shadow-sm shadow-brand-red/20"
                            >
                              {updating === det.idDetalle ? "..." : `Marcar ${itemEstadoLabels[next]}`}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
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

              <div className="relative px-4 sm:px-6 pt-6 pb-4 border-b border-gray-100">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <div className="w-9 h-9 rounded-xl bg-brand-red flex items-center justify-center">
                        <span className="text-sm font-black text-white">#{selectedOrder.id}</span>
                      </div>
                      <div>
                        <h3 className="text-lg font-black text-black uppercase tracking-tight">
                          Pedido #{selectedOrder.id}
                        </h3>
                        <p className="text-xs font-semibold text-gray-500">
                          {formatDate(selectedOrder.createDate)}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm font-bold text-gray-700 mt-1">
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

                <div className="flex items-center gap-2 mt-3 flex-wrap">
                  <span className={`inline-flex px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-full ${
                    selectedOrder.estadoOrden === "En Preparacion"
                      ? "text-sky-700 bg-sky-100"
                      : "text-blue-700 bg-blue-100"
                  }`}>
                    {selectedOrder.estadoOrden === "En Preparacion" ? "En Preparación" : selectedOrder.estadoOrden}
                  </span>
                  <span className="text-[10px] font-bold text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                    {selectedOrder.tipoEntrega === "Domicilio" ? "A Domicilio" : "Para Llevar"}
                  </span>
                  <span className="text-[10px] font-bold text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                    {selectedOrder.numeroComensales} comensal{selectedOrder.numeroComensales !== 1 ? "es" : ""}
                  </span>
                  {selectedOrder.nombreSucursal && (
                    <span className="text-[10px] font-bold text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                      {selectedOrder.nombreSucursal}
                    </span>
                  )}
                </div>
              </div>

              <div className="overflow-y-auto px-4 sm:px-6 py-4 flex-1 space-y-3">
                {selectedOrder.preferenciasCliente && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                    <p className="text-[10px] font-bold text-amber-700 uppercase tracking-wider mb-1">⚠️ Preferencias del cliente</p>
                    <p className="text-sm font-bold text-gray-800 break-words">{selectedOrder.preferenciasCliente}</p>
                  </div>
                )}
                {selectedOrder.detalles.filter((d) => !d.idTopping).map((det) => (
                  <div key={det.idDetalle} className="bg-gray-50 rounded-xl p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <span className={`text-lg font-black leading-none mt-0.5 flex-shrink-0 ${det.estadoItem === "Cancelado" ? "text-red-400" : "text-brand-red"}`}>{det.cantidad}x</span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className={`text-sm font-black truncate ${det.estadoItem === "Cancelado" ? "text-red-400 line-through" : "text-black"}`}>{det.nombreProducto ?? det.nombreCombo ?? "Producto"}</p>
                            <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded-full ${
                              det.tipoItem === "bebida" ? "bg-sky-100 text-sky-600" : "bg-amber-100 text-amber-600"
                            }`}>
                              {det.tipoItem === "bebida" ? "Bebida" : "Comida"}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <span className="text-[10px] font-semibold text-gray-500">${parseFloat(det.precioUnitario).toFixed(2)} c/u</span>
                            <span className={`inline-flex px-2 py-0.5 text-[9px] font-black uppercase tracking-wider rounded-full ${
                              estadoBadge[det.estadoItem] ?? "text-gray-600 bg-gray-200"
                            }`}>
                              {det.estadoItem === "En Preparacion" ? "En Preparación" : det.estadoItem}
                            </span>
                            {det.estadoItem !== "Cancelado" && (
                              <button
                                onClick={() => setPendingCancel({ type: "item", orderId: selectedOrder.id, detalleId: det.idDetalle })}
                                disabled={cancelling === `item-${det.idDetalle}`}
                                className="px-2.5 py-1 rounded-lg border border-red-200 text-[9px] font-black uppercase text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                              >
                                {cancelling === `item-${det.idDetalle}` ? "..." : "Cancelar"}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    {det.toppings.length > 0 && (
                      <div className="border-t border-gray-200 pt-2 mt-2">
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Extras</p>
                        <div className="space-y-1">
                          {det.toppings.map((top) => (
                            <div key={top.idDetalle} className="flex items-center justify-between pl-2">
                              <p className="text-xs font-semibold text-gray-600">{top.nombreTopping}</p>
                              <span className="text-xs font-semibold text-gray-500">${parseFloat(top.subtotal).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Progress bar */}
              <div className="px-4 sm:px-6 py-4 bg-gray-50/80 border-t border-gray-100">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Progreso</span>
                  <div className="flex-1 h-2 rounded-full bg-gray-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand-red transition-all duration-500"
                      style={{ width: `${(listosPadres(selectedOrder).length / Math.max(activePadres(selectedOrder).length, 1)) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-black text-brand-red">
                    {listosPadres(selectedOrder).length}
                    <span className="text-gray-400">/</span>
                    {activePadres(selectedOrder).length}
                  </span>
                </div>
              </div>

              <div className="px-4 sm:px-6 pb-4 pt-2 bg-gray-50/80 flex flex-col sm:flex-row gap-2">
                {selectedOrder.estadoOrden !== "Cancelada" && (
                  <button
                    onClick={() => setPendingCancel({ type: "order", orderId: selectedOrder.id })}
                    disabled={cancelling === `order-${selectedOrder.id}`}
                    className="flex-shrink-0 px-4 py-3 rounded-xl border-2 border-red-200 text-red-600 text-sm font-black uppercase tracking-wider hover:bg-red-50 transition-colors disabled:opacity-50"
                  >
                    {cancelling === `order-${selectedOrder.id}` ? "..." : "Cancelar pedido"}
                  </button>
                )}
                <button
                  onClick={() => setSelectedOrder(null)}
                  className={`${selectedOrder.estadoOrden === "Cancelada" ? "w-full" : "flex-1"} py-3 rounded-xl bg-gray-900 text-white text-sm font-black uppercase tracking-wider hover:bg-gray-800 transition-colors`}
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
        title={pendingCancel?.type === "item" ? "Cancelar alimento" : "Cancelar pedido"}
        message={
          pendingCancel?.type === "item"
            ? `¿Seguro que deseas cancelar "${pendingDetalle?.nombreProducto ?? pendingDetalle?.nombreCombo ?? "este alimento"}"? Los extras incluidos también se cancelarán y el total se recalculará.`
            : pendingOrder
              ? `¿Seguro que deseas cancelar el pedido #${pendingOrder.id} de ${pendingOrder.nombreCliente}? Esta acción no se puede deshacer.`
              : ""
        }
        confirmLabel={pendingCancel?.type === "item" ? "Sí, cancelar" : "Sí, cancelar pedido"}
        loading={cancelling !== null}
        onConfirm={confirmCancel}
        onClose={() => setPendingCancel(null)}
      />
    </motion.div>
  );
}
