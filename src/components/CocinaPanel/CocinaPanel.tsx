import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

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
};

const itemEstadoLabels: Record<string, string> = {
  Pendiente: "Pendiente",
  "En Preparacion": "En Preparación",
  Listo: "Listo",
};

const estadoBadge: Record<string, string> = {
  Pendiente: "text-amber-700 bg-amber-100",
  "En Preparacion": "text-sky-700 bg-sky-100",
  Listo: "text-emerald-700 bg-emerald-100",
};

function ConfirmModal({
  open,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
  loading,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={onCancel}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 30 }}
            transition={{ type: "spring", duration: 0.5 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-gray-200/60 overflow-hidden"
          >
            <div className="p-6 sm:p-8 text-center">
              <div className="w-14 h-14 rounded-2xl bg-brand-red/10 flex items-center justify-center mx-auto mb-5">
                <svg className="w-7 h-7 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
              </div>
              <h3 className="text-lg font-black text-black uppercase tracking-tight mb-2">{title}</h3>
              <p className="text-sm text-gray-500 font-semibold mb-6">{message}</p>
              <div className="flex gap-3">
                <button
                  onClick={onCancel}
                  disabled={loading}
                  className="flex-1 py-3 bg-gray-100 text-gray-600 text-xs font-black uppercase tracking-wider rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={onConfirm}
                  disabled={loading}
                  className="flex-1 py-3 bg-brand-red text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50 shadow-lg shadow-brand-red/20"
                >
                  {loading ? "..." : confirmLabel}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function CocinaPanel({ tipo }: { tipo: "comida" | "bebida" }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmDetalleId, setConfirmDetalleId] = useState<number | null>(null);
  const [confirmNewStatus, setConfirmNewStatus] = useState<string | null>(null);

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
    setConfirmOpen(false);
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
      setConfirmDetalleId(null);
      setConfirmNewStatus(null);
    }
  };

  const requestConfirm = (detalleId: number, newStatus: string) => {
    setConfirmDetalleId(detalleId);
    setConfirmNewStatus(newStatus);
    setConfirmOpen(true);
  };

  const relevantOrders = orders.filter((o) =>
    ["En Preparacion", "Lista"].includes(o.estadoOrden),
  );

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("es-MX", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const confirmTitle = confirmNewStatus === "Listo"
    ? "¿Marcar como Listo?"
    : confirmNewStatus === "En Preparacion"
    ? "¿Iniciar preparación?"
    : "¿Cambiar estado?";

  const confirmMessage = confirmNewStatus === "Listo"
    ? "Confirma que este producto está completamente preparado y listo para servir."
    : confirmNewStatus === "En Preparacion"
    ? "Confirma que comenzarás a preparar este producto."
    : "¿Estás seguro de cambiar el estado de este producto?";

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
      const items = o.detalles.filter((d) => d.tipoItem === tipo && !d.idTopping);
      return {
        pendientes: acc.pendientes + items.filter((d) => d.estadoItem === "Pendiente").length,
        preparando: acc.preparando + items.filter((d) => d.estadoItem === "En Preparacion").length,
        listos: acc.listos + items.filter((d) => d.estadoItem === "Listo").length,
      };
    },
    { pendientes: 0, preparando: 0, listos: 0 },
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* Summary bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-xl border border-gray-200/60 px-4 py-3">
          <p className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">Pendientes</p>
          <p className="text-2xl font-black text-amber-600 mt-0.5">{totals.pendientes}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200/60 px-4 py-3">
          <p className="text-[10px] font-bold text-sky-600 uppercase tracking-wider">En Preparación</p>
          <p className="text-2xl font-black text-sky-600 mt-0.5">{totals.preparando}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200/60 px-4 py-3">
          <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Completados</p>
          <p className="text-2xl font-black text-emerald-600 mt-0.5">{totals.listos}</p>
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
        <div className="grid gap-4">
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
                className="bg-white rounded-2xl shadow-xl border border-gray-200/60 overflow-hidden cursor-pointer hover:border-gray-300 transition-colors"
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
                  <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                      {order.tipoEntrega === "Domicilio" ? "A Domicilio" : "Para Llevar"}
                    </span>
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
                        className={`flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3 ${itemEstadoStyles[det.estadoItem] ?? ""}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-base font-black text-gray-700 flex-shrink-0">
                            {det.cantidad}x
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-black truncate">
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
                        {next && (
                          <button
                            onClick={(e) => { e.stopPropagation(); requestConfirm(det.idDetalle, next); }}
                            disabled={updating === det.idDetalle}
                            className="flex-shrink-0 px-4 py-2 rounded-xl bg-brand-red text-[10px] font-black uppercase text-white hover:bg-red-700 transition-colors disabled:opacity-50 shadow-sm shadow-brand-red/20"
                          >
                            {updating === det.idDetalle ? "..." : `Marcar ${itemEstadoLabels[next]}`}
                          </button>
                        )}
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
                {selectedOrder.detalles.filter((d) => !d.idTopping).map((det) => (
                  <div key={det.idDetalle} className="bg-gray-50 rounded-xl p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="text-lg font-black text-brand-red leading-none mt-0.5 flex-shrink-0">{det.cantidad}x</span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-black text-black truncate">{det.nombreProducto ?? det.nombreCombo ?? "Producto"}</p>
                            <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded-full ${
                              det.tipoItem === "bebida" ? "bg-sky-100 text-sky-600" : "bg-amber-100 text-amber-600"
                            }`}>
                              {det.tipoItem === "bebida" ? "Bebida" : "Comida"}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-semibold text-gray-500">${parseFloat(det.precioUnitario).toFixed(2)} c/u</span>
                            <span className={`inline-flex px-2 py-0.5 text-[9px] font-black uppercase tracking-wider rounded-full ${
                              estadoBadge[det.estadoItem] ?? "text-gray-600 bg-gray-200"
                            }`}>
                              {det.estadoItem === "En Preparacion" ? "En Preparación" : det.estadoItem}
                            </span>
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
                      style={{ width: `${(selectedOrder.detalles.filter((d) => d.estadoItem === "Listo" && !d.idTopping).length / Math.max(selectedOrder.detalles.filter((d) => !d.idTopping).length, 1)) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-black text-brand-red">
                    {selectedOrder.detalles.filter((d) => d.estadoItem === "Listo" && !d.idTopping).length}
                    <span className="text-gray-400">/</span>
                    {selectedOrder.detalles.filter((d) => !d.idTopping).length}
                  </span>
                </div>
              </div>

              <div className="px-4 sm:px-6 pb-4 pt-2 bg-gray-50/80">
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="w-full py-3 rounded-xl bg-gray-900 text-white text-sm font-black uppercase tracking-wider hover:bg-gray-800 transition-colors"
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmModal
        open={confirmOpen}
        title={confirmTitle}
        message={confirmMessage}
        confirmLabel={confirmNewStatus === "Listo" ? "Sí, está Listo" : "Sí, cambiar"}
        onConfirm={() => {
          if (confirmDetalleId != null && confirmNewStatus) {
            updateItemStatus(confirmDetalleId, confirmNewStatus);
          }
        }}
        onCancel={() => {
          setConfirmOpen(false);
          setConfirmDetalleId(null);
          setConfirmNewStatus(null);
        }}
        loading={updating === confirmDetalleId}
      />
    </motion.div>
  );
}
