import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import StatusTabs from "./StatusTabs";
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

const nextStatus: Record<string, string | null> = {
  Recibida: "En Preparacion",
  Lista: "Enviada",
  Enviada: "Entregada",
};

const isTransferPending = (order: Order) =>
  order.metodoPago === "transferencia" && !order.pagoVerificado;

const getWhatsAppReceiptLink = (order: Order): string | null => {
  if (!order.telefonoCliente) return null;
  let phone = order.telefonoCliente.replace(/[^0-9]/g, "");
  if (!phone.startsWith("52") && phone.length === 10) {
    phone = `52${phone}`;
  }
  const message = encodeURIComponent(
    `Hola, soy del negocio. Para confirmar tu pedido *#${order.id}* por transferencia, por favor envía el comprobante de pago.`
  );
  return `https://wa.me/${phone}?text=${message}`;
};

const whatsappStatusMessages: Record<string, { emoji: string; text: string }> = {
  "En Preparacion": { emoji: "🔥", text: "está EN PREPARACIÓN" },
  Lista: { emoji: "✅", text: "está LISTO" },
  Enviada: { emoji: "🚗", text: "va EN CAMINO" },
  Entregada: { emoji: "📦", text: "ha sido ENTREGADO" },
};

function getWhatsAppStatusLink(order: Order, status: string): string | null {
  if (!order.telefonoCliente) return null;
  const msg = whatsappStatusMessages[status];
  if (!msg) return null;

  let phone = order.telefonoCliente.replace(/[^0-9]/g, "");
  if (!phone.startsWith("52") && phone.length === 10) {
    phone = `52${phone}`;
  }

  const sinTotal = ["En Preparacion", "Entregada"].includes(status);
  const totalLine = sinTotal
    ? ""
    : `💰 Total: $${parseFloat(order.total).toFixed(2)}\n\n`;

  let paymentLine = "";
  if (status === "Enviada") {
    if (order.metodoPago === "efectivo") {
      paymentLine = `💵 Por favor, prepare el importe de pago.\n\n`;
    } else if (order.metodoPago === "tarjeta") {
      paymentLine = `💳 Por favor, prepare su tarjeta(s) de preferencia para el pago, por favor.\n\n`;
    }
  }

  const message = encodeURIComponent(
    `🔥 *LAS DELICIAS DE LA BIRRIA*\n\n` +
    `¡Hola *${order.nombreCliente}*!\n\n` +
    `${msg.emoji} Tu pedido *#${order.id}* ${msg.emoji} ${msg.text}\n\n` +
    `${totalLine}` +
    `${paymentLine}` +
    `📞 Contáctanos si necesitas ayuda.\n` +
    `🙌 ¡Gracias por tu preferencia!`
  );

  return `https://wa.me/${phone}?text=${message}`;
}

const activePadres = (order: Order) =>
  order.detalles.filter((d) => !d.idTopping && d.estadoItem !== "Cancelado");
const listosPadres = (order: Order) =>
  activePadres(order).filter((d) => d.estadoItem === "Listo");

export default function Pedidos({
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
  const [updating, setUpdating] = useState<number | null>(null);
  const [verifying, setVerifying] = useState<number | null>(null);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [pendingCancel, setPendingCancel] = useState<
    | { type: "order"; orderId: number }
    | { type: "item"; orderId: number; detalleId: number }
    | null
  >(null);

  const [whatsappOrder, setWhatsappOrder] = useState<Order | null>(null);
  const [whatsappStatus, setWhatsappStatus] = useState<string | null>(null);

  const filteredOrders = orders.filter((o) => {
    if (filter !== "todos" && o.estadoOrden !== filter) return false;
    const orderFecha = new Date(o.fechaEstado).toLocaleDateString("en-CA");
    return orderFecha === fecha;
  });

  const updateStatus = async (orderId: number, newStatus: string) => {
    setUpdating(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ estadoOrden: newStatus }),
      });
      const json = await res.json();
      if (json.success) {
        onOrdersChange(
          orders.map((o) => (o.id === orderId ? { ...o, estadoOrden: newStatus } : o)),
        );
        if (selectedOrder?.id === orderId) {
          setSelectedOrder((prev) => prev ? { ...prev, estadoOrden: newStatus } : null);
        }
        const updatedOrder = orders.find((o) => o.id === orderId);
        if (updatedOrder && whatsappStatusMessages[newStatus]) {
          setWhatsappOrder({ ...updatedOrder, estadoOrden: newStatus });
          setWhatsappStatus(newStatus);
        }
      }
    } catch (err) {
      console.error("Error al actualizar estado:", err);
    } finally {
      setUpdating(null);
    }
  };

  const verifyPayment = async (orderId: number) => {
    setVerifying(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}/payment/verify`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });
      const json = await res.json();
      if (json.success) {
        onOrdersChange(
          orders.map((o) => (o.id === orderId ? { ...o, pagoVerificado: true } : o)),
        );
        if (selectedOrder?.id === orderId) {
          setSelectedOrder((prev) => (prev ? { ...prev, pagoVerificado: true } : null));
        }
      }
    } catch (err) {
      console.error("Error al verificar pago:", err);
    } finally {
      setVerifying(null);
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
        onOrdersChange(orders.map((o) => (o.id === orderId ? json.data : o)));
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
        onOrdersChange(orders.map((o) => (o.id === json.data.id ? json.data : o)));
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
      <div className="hidden xl:block space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-500 font-semibold">
            Total de pedidos: <span className="text-black font-black">{filteredOrders.length}</span>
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

        <StatusTabs filter={filter} onFilterChange={onFilterChange} />
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-8 md:p-12 text-center">
          <svg className="w-16 h-16 text-gray-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke-width={1} stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
          </svg>
          <p className="text-sm font-bold text-gray-400">No hay pedidos {filter !== "todos" ? estadoLabels[filter]?.toLowerCase() : ""}</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
          {filteredOrders.map((order) => (
            <motion.div
              key={order.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => setSelectedOrder(order)}
              className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-5 cursor-pointer hover:border-gray-300 transition-colors min-w-0"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0`}>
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
                {["Recibida", "En Preparacion", "Lista"].includes(order.estadoOrden) && (
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
                    {listosPadres(order).length}/{activePadres(order).length} listo
                  </span>
                )}
              </div>

              {/* Progress bar */}
              {["Recibida", "En Preparacion", "Lista"].includes(order.estadoOrden) && (
                <div className="mb-3">
                  <div className="w-full h-1 rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-400 transition-all"
                      style={{ width: `${(listosPadres(order).length / Math.max(activePadres(order).length, 1)) * 100}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1 mb-3">
                {order.detalles.filter((d) => !d.idTopping).slice(0, 4).map((det) => (
                  <p key={det.idDetalle} className="text-xs text-gray-600 font-semibold flex items-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                      det.estadoItem === "Cancelado" ? "bg-red-300" : det.tipoItem === "bebida" ? "bg-sky-400" : "bg-amber-400"
                    }`} />
                    <span className={`truncate min-w-0 ${det.estadoItem === "Cancelado" ? "text-red-400 line-through" : ""}`}>{det.cantidad}x {det.nombreProducto ?? det.nombreCombo ?? "Producto"}</span>
                    <span className={`ml-auto text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full border ${
                      det.estadoItem === "Cancelado"
                        ? "text-red-600 bg-red-50 border-red-200"
                        : det.estadoItem === "Listo"
                          ? "text-emerald-600 bg-emerald-50 border-emerald-200"
                          : det.estadoItem === "En Preparacion"
                            ? "text-sky-600 bg-sky-50 border-sky-200"
                            : "text-amber-600 bg-amber-50 border-amber-200"
                    }`}>
                      {det.estadoItem === "En Preparacion" ? "Prep." : det.estadoItem}
                    </span>
                  </p>
                ))}
                {activePadres(order).length > 4 && (
                  <p className="text-xs text-gray-400 font-semibold ml-3">
                    +{activePadres(order).length - 4} más
                  </p>
                )}
              </div>

              {/* Payment info */}
              {order.metodoPago && (
                <div className="mb-3 text-xs font-semibold flex flex-wrap items-center gap-1.5">
                  <span className="text-gray-400">💳</span>
                  <span className="text-gray-600 capitalize">{order.metodoPago === "efectivo" ? "Efectivo" : order.metodoPago === "transferencia" ? "Transferencia" : "Tarjeta"}</span>
                  {order.metodoPago === "efectivo" && order.pagaCon && (
                    <span className="text-gray-500">
                      · Paga con ${parseFloat(order.pagaCon).toFixed(2)}
                      {order.cambio && ` · Cambio $${parseFloat(order.cambio).toFixed(2)}`}
                    </span>
                  )}
                  {order.metodoPago === "transferencia" && isTransferPending(order) && (
                    <span className="text-amber-600">· ⚠️ Verificar pago</span>
                  )}
                  {order.metodoPago === "transferencia" && !isTransferPending(order) && <span className="text-emerald-600">· Transferido ✅</span>}
                  {order.metodoPago === "tarjeta" && <span className="text-indigo-600">· Terminal 💳</span>}
                </div>
              )}

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between pt-3 border-t border-gray-100">
                <span className="text-base font-black text-black">
                  ${parseFloat(order.total).toFixed(2)}
                </span>
                <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                  {(() => {
                    const next = nextStatus[order.estadoOrden];
                    if (isTransferPending(order) && order.estadoOrden === "Recibida") {
                      return (
                        <button
                          onClick={() => verifyPayment(order.id)}
                          disabled={verifying === order.id}
                          className="w-full sm:w-auto px-4 py-2 rounded-xl bg-amber-500 text-[10px] font-black uppercase text-white hover:bg-amber-600 transition-colors disabled:opacity-50"
                        >
                          {verifying === order.id ? "..." : "Verificar pago"}
                        </button>
                      );
                    }
                    if (order.estadoOrden === "En Preparacion") {
                      return (
                        <span className="w-full sm:w-auto text-center px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-[10px] font-black uppercase text-amber-600">
                          En cocina
                        </span>
                      );
                    }
                    return next ? (
                      <button
                        onClick={() => updateStatus(order.id, next)}
                        disabled={updating === order.id}
                        className="w-full sm:w-auto px-4 py-2 rounded-xl bg-brand-red text-[10px] font-black uppercase text-white hover:bg-red-700 transition-colors disabled:opacity-50"
                      >
                        {updating === order.id ? "..." : order.estadoOrden === "Recibida" ? "Enviar a cocina" : `→ ${estadoLabels[next]}`}
                      </button>
                    ) : null;
                  })()}
                  {["Recibida", "Lista", "Enviada"].includes(order.estadoOrden) && (
                    <button
                      onClick={() => setPendingCancel({ type: "order", orderId: order.id })}
                      disabled={cancelling === `order-${order.id}`}
                      className="w-full sm:w-auto px-4 py-2 rounded-xl border-2 border-red-200 text-[10px] font-black uppercase text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                    >
                      {cancelling === `order-${order.id}` ? "..." : "Cancelar"}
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

                {selectedOrder.metodoPago && (
                  <div className={`mt-3 p-3 rounded-xl border ${
                    isTransferPending(selectedOrder)
                      ? "bg-amber-50/80 border-amber-200"
                      : "bg-emerald-50/80 border-emerald-100"
                  }`}>
                    <p className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${
                      isTransferPending(selectedOrder) ? "text-amber-600" : "text-emerald-500"
                    }`}>Método de pago</p>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-gray-800 capitalize">
                        {selectedOrder.metodoPago === "efectivo" ? "💵 Efectivo" : selectedOrder.metodoPago === "transferencia" ? "🏦 Transferencia" : "💳 Tarjeta"}
                      </span>
                    </div>
                    {selectedOrder.metodoPago === "efectivo" && selectedOrder.pagaCon && (
                      <div className="mt-1 space-y-0.5">
                        <p className="text-xs font-semibold text-gray-600">Paga con: ${parseFloat(selectedOrder.pagaCon).toFixed(2)}</p>
                        {selectedOrder.cambio && (
                          <p className="text-xs font-bold text-amber-600">⚠️ Cambio: $${parseFloat(selectedOrder.cambio).toFixed(2)} — El repartidor debe llevar cambio</p>
                        )}
                      </div>
                    )}
                    {selectedOrder.metodoPago === "transferencia" && isTransferPending(selectedOrder) && (
                      <div className="mt-2 space-y-2">
                        <p className="text-xs font-bold text-amber-700">⚠️ Pago pendiente de verificar</p>
                        <p className="text-xs font-semibold text-gray-600">
                          Revisa el comprobante en el WhatsApp del negocio. Cuando esté confirmado, marca el pago como verificado.
                        </p>
                        <a
                          href={getWhatsAppReceiptLink(selectedOrder) || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500 text-white text-[10px] font-black uppercase tracking-wider hover:bg-green-600 transition-colors"
                        >
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                          </svg>
                          Revisar WhatsApp
                        </a>
                      </div>
                    )}
                    {selectedOrder.metodoPago === "transferencia" && !isTransferPending(selectedOrder) && (
                      <p className="text-xs font-semibold text-emerald-600 mt-1">✅ Pago verificado — El repartidor solo entrega (ya pagado)</p>
                    )}
                    {selectedOrder.metodoPago === "tarjeta" && (
                      <p className="text-xs font-semibold text-indigo-600 mt-1">💳 El repartidor debe llevar terminal</p>
                    )}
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
                {selectedOrder.detalles.filter((d) => !d.idTopping).map((det) => (
                    <div key={det.idDetalle} className="bg-gray-50 rounded-xl p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <span className={`text-lg font-black leading-none mt-0.5 ${det.estadoItem === "Cancelado" ? "text-red-400" : "text-brand-red"}`}>{det.cantidad}x</span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className={`text-sm font-black truncate ${det.estadoItem === "Cancelado" ? "text-red-400 line-through" : "text-black"}`}>{det.nombreProducto ?? det.nombreCombo ?? "Producto"}</p>
                            <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded-full ${
                              det.tipoItem === "bebida" ? "bg-sky-100 text-sky-600" : "bg-amber-100 text-amber-600"
                            }`}>
                              {det.tipoItem === "bebida" ? "Bebida" : "Comida"}
                            </span>
                          </div>
                          <p className="text-[10px] font-semibold text-gray-400 mt-0.5">${parseFloat(det.precioUnitario).toFixed(2)} c/u</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap justify-end">
                        <span className={`inline-flex px-2 py-0.5 text-[9px] font-black uppercase tracking-wider rounded-full border ${
                          det.estadoItem === "Cancelado"
                            ? "text-red-600 bg-red-50 border-red-200"
                            : det.estadoItem === "Listo"
                              ? "text-emerald-600 bg-emerald-50 border-emerald-200"
                              : det.estadoItem === "En Preparacion"
                                ? "text-sky-600 bg-sky-50 border-sky-200"
                                : "text-amber-600 bg-amber-50 border-amber-200"
                        }`}>
                          {det.estadoItem === "En Preparacion" ? "En Preparación" : det.estadoItem}
                        </span>
                        <span className={`text-sm font-black ${det.estadoItem === "Cancelado" ? "text-gray-400" : "text-brand-red"}`}>${parseFloat(det.subtotal).toFixed(2)}</span>
                        {det.estadoItem !== "Cancelado" && (
                          <button
                            onClick={() => setPendingCancel({ type: "item", orderId: selectedOrder.id, detalleId: det.idDetalle })}
                            disabled={cancelling === `item-${det.idDetalle}`}
                            className="w-full sm:w-auto px-2.5 py-1 rounded-lg border border-red-200 text-[9px] font-black uppercase text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                          >
                            {cancelling === `item-${det.idDetalle}` ? "..." : "Cancelar"}
                          </button>
                        )}
                      </div>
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

              {/* Per-item progress summary */}
              {["Recibida", "En Preparacion", "Lista"].includes(selectedOrder.estadoOrden) && (
                <div className="px-6 py-2 bg-gray-50/80 border-t border-gray-100">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-gray-500">
                    <span>Progreso:</span>
                    <div className="flex-1 h-1.5 rounded-full bg-gray-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all"
                        style={{ width: `${(listosPadres(selectedOrder).length / Math.max(activePadres(selectedOrder).length, 1)) * 100}%` }}
                      />
                    </div>
                    <span className="text-emerald-600">{listosPadres(selectedOrder).length}/{activePadres(selectedOrder).length}</span>
                  </div>
                </div>
              )}

              {/* Status update buttons in modal */}
              {(() => {
                const next = nextStatus[selectedOrder.estadoOrden];
                const pendingTransfer = isTransferPending(selectedOrder);
                return (
                  <div className="px-6 pb-4 pt-2 bg-gray-50/80 flex flex-col sm:flex-row gap-2">
                    {pendingTransfer && next && (
                      <button
                        onClick={() => verifyPayment(selectedOrder.id)}
                        disabled={verifying === selectedOrder.id}
                        className="flex-1 py-3 rounded-xl bg-amber-500 text-white text-sm font-black uppercase tracking-wider hover:bg-amber-600 transition-colors disabled:opacity-50"
                      >
                        {verifying === selectedOrder.id ? "..." : "Verificar pago"}
                      </button>
                    )}
                    {!pendingTransfer && next && (
                      <button
                        onClick={() => {
                          updateStatus(selectedOrder.id, next);
                        }}
                        disabled={updating === selectedOrder.id}
                        className="flex-1 py-3 rounded-xl bg-brand-red text-white text-sm font-black uppercase tracking-wider hover:bg-red-700 transition-colors disabled:opacity-50"
                      >
                        {updating === selectedOrder.id ? "..." : `Marcar como ${estadoLabels[next]}`}
                      </button>
                    )}
                    {["Recibida", "Lista", "Enviada"].includes(selectedOrder.estadoOrden) && (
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
                      className={`${next ? "flex-shrink-0 px-4" : "flex-1"} py-3 rounded-xl bg-gray-900 text-white text-sm font-black uppercase tracking-wider hover:bg-gray-800 transition-colors`}
                    >
                      Cerrar
                    </button>
                  </div>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* WhatsApp notification modal */}
      <AnimatePresence>
        {whatsappOrder && whatsappStatus && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => { setWhatsappOrder(null); setWhatsappStatus(null); }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 30 }}
              transition={{ type: "spring", duration: 0.5 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-gray-200/60 overflow-hidden"
            >
              <div className="p-8 text-center">
                <div className="w-14 h-14 rounded-2xl bg-green-50 flex items-center justify-center mx-auto mb-5">
                  <svg className="w-7 h-7 text-green-600" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                </div>
                <h3 className="text-lg font-black text-black uppercase tracking-tight mb-2">Notificar al cliente</h3>
                <p className="text-sm text-gray-500 font-semibold mb-6">
                  Pedido <span className="font-black text-black">#{whatsappOrder.id}</span> — {whatsappOrder.nombreCliente}
                </p>
                <a
                  href={getWhatsAppStatusLink(whatsappOrder, whatsappStatus) || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => { setWhatsappOrder(null); setWhatsappStatus(null); }}
                  className="block w-full py-3 bg-green-500 text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-green-600 transition-colors shadow-lg shadow-green-500/20 text-center"
                >
                  Enviar por WhatsApp
                </a>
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
