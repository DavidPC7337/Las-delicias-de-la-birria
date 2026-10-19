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
  idSucursal: number;
  nombreSucursal: string;
  subtotal: string;
  descuento: string;
  total: string;
  tipoEntrega: string;
  estadoOrden: string;
  numeroComensales: number;
  entregaEstimada: string | null;
  entregaMinutosMin: number | null;
  entregaMinutosMax: number | null;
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

const tipoEntregaLabels: Record<string, string> = {
  Domicilio: "A Domicilio",
  "Para Llevar": "Para Llevar",
  "Comensal Mesa": "Comensal en Mesa",
};

const formatHora = (iso: string) =>
  new Date(iso).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });

const tipoEntregaIcons: Record<string, string> = {
  Domicilio: "M15 10.5a3 3 0 11-6 0 3 3 0 016 0zM19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z",
  "Para Llevar": "M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12",
};

export default function Pedidos() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch("/api/orders", {
          credentials: "include",
        });
        const json = await res.json();
        if (json.success) {
          const clientOrders = json.data.filter(
            (o: Order) => o.estadoOrden !== "Entregada" && o.estadoOrden !== "Cancelada",
          );
          setOrders(clientOrders);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("es-MX", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-20"
      >
        <div className="w-10 h-10 border-2 border-brand-red border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm font-bold text-gray-500">Cargando pedidos...</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-5"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500 font-semibold">
          Pedidos activos:{" "}
          <span className="text-black font-black">{orders.length}</span>
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-8 md:p-12 text-center">
          <svg className="w-16 h-16 text-gray-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke-width={1} stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
          </svg>
          <p className="text-sm font-bold text-gray-500">No tienes pedidos activos</p>
          <p className="text-xs text-gray-500 font-semibold mt-1">
            Realiza tu primer pedido desde el menú
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {orders.map((order, i) => (
            <motion.button
              key={order.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              onClick={() => setSelectedOrder(order)}
              className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-5 text-left w-full cursor-pointer hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-200 group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-red/10 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-black uppercase tracking-tight">
                      Pedido #{order.id}
                    </h4>
                    <p className="text-xs font-semibold text-gray-500">
                      {formatDate(order.createDate)}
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
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d={tipoEntregaIcons[order.tipoEntrega] ?? tipoEntregaIcons["Para Llevar"]} />
                  </svg>
                  {tipoEntregaLabels[order.tipoEntrega] ?? order.tipoEntrega}
                </span>
                <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                  {order.detalles.length} artículo{order.detalles.length !== 1 ? "s" : ""}
                </span>
                {order.entregaEstimada && (
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
                    🕒 Llega a las {formatHora(order.entregaEstimada)}
                  </span>
                )}
                {order.tipoEntrega === "Domicilio" && order.direccionCalle && (
                  <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full inline-flex items-center gap-1">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                    </svg>
                    {order.direccionCalle} #{order.direccionNumeroExterior}
                  </span>
                )}
              </div>

              <div className="space-y-1 mb-3">
                {order.detalles.slice(0, 3).map((det) => (
                  <p key={det.idDetalle} className="text-xs text-gray-600 font-semibold flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-gray-300 flex-shrink-0" />
                    <span className="truncate">{det.cantidad}x {det.nombreProducto ?? det.nombreCombo ?? det.nombreTopping}</span>
                  </p>
                ))}
                {order.detalles.length > 3 && (
                  <p className="text-xs text-gray-500 font-semibold ml-3">
                    +{order.detalles.length - 3} más
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Total
                </span>
                <span className="text-base font-black text-black">
                  ${parseFloat(order.total).toFixed(2)}
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      )}

      {/* Order detail modal */}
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
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4 pointer-events-none" />

              {/* Header */}
              <div className="relative px-6 pt-6 pb-3 border-b border-gray-100">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-brand-red/10 flex items-center justify-center flex-shrink-0">
                      <svg className="w-6 h-6 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-black uppercase tracking-tight">
                        Pedido #{selectedOrder.id}
                      </h3>
                      <p className="text-xs font-semibold text-gray-500 mt-0.5">
                        {formatDate(selectedOrder.createDate)}
                      </p>
                    </div>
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

                <div className="flex flex-wrap items-center gap-2 mt-4">
                  <span
                    className={`inline-flex px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-full border ${
                      estadoStyles[selectedOrder.estadoOrden] ?? "text-gray-600 bg-gray-100 border-gray-200"
                    }`}
                  >
                    {estadoLabels[selectedOrder.estadoOrden] ?? selectedOrder.estadoOrden}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d={tipoEntregaIcons[selectedOrder.tipoEntrega]} />
                    </svg>
                    {tipoEntregaLabels[selectedOrder.tipoEntrega] ?? selectedOrder.tipoEntrega}
                  </span>
                  <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                    {selectedOrder.detalles.length} artículo{selectedOrder.detalles.length !== 1 ? "s" : ""}
                  </span>
                  <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                    {selectedOrder.numeroComensales} comensal{selectedOrder.numeroComensales !== 1 ? "es" : ""}
                  </span>
                </div>

                {selectedOrder.entregaEstimada && selectedOrder.entregaMinutosMax !== null && (
                  <div className="mt-4 p-3 rounded-xl bg-amber-50/80 border border-amber-100">
                    <p className="text-[10px] font-bold text-amber-600 uppercase tracking-wider mb-1">Entrega estimada</p>
                    <p className="text-sm font-bold text-gray-800">
                      Llega entre {selectedOrder.entregaMinutosMin} y {selectedOrder.entregaMinutosMax} min
                    </p>
                    <p className="text-xs font-semibold text-gray-500">
                      A más tardar a las {formatHora(selectedOrder.entregaEstimada)}
                    </p>
                  </div>
                )}

                {/* Address section */}
                {selectedOrder.tipoEntrega === "Domicilio" && selectedOrder.direccionCalle && (
                  <div className="mt-4 p-3 rounded-xl bg-indigo-50/80 border border-indigo-100">
                    <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider mb-1">Dirección de entrega</p>
                    {selectedOrder.direccionAlias && (
                      <p className="text-xs font-black text-indigo-700 uppercase">{selectedOrder.direccionAlias}</p>
                    )}
                    <p className="text-sm font-bold text-gray-800">
                      {selectedOrder.direccionCalle} #{selectedOrder.direccionNumeroExterior}
                      {selectedOrder.direccionNumeroInterior && ` Int. ${selectedOrder.direccionNumeroInterior}`}
                    </p>
                    <p className="text-xs font-semibold text-gray-500">
                      {selectedOrder.direccionColonia}
                      {selectedOrder.direccionCodigoPostal && `, CP ${selectedOrder.direccionCodigoPostal}`}
                    </p>
                  </div>
                )}
              </div>

              {/* Items */}
              <div className="overflow-y-auto px-6 py-4 flex-1 space-y-3">
                {selectedOrder.detalles.map((det) => (
                    <div key={det.idDetalle} className="bg-gray-50 rounded-xl p-4 space-y-3">
                    {/* Product row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="text-lg font-black text-brand-red leading-none mt-0.5">{det.cantidad}x</span>
                        <div className="min-w-0">
                          <p className="text-sm font-black text-black leading-tight break-words">
                            {det.nombreProducto ?? det.nombreCombo}
                          </p>
                          <p className="text-[10px] font-semibold text-gray-500 mt-0.5">
                            ${parseFloat(det.precioUnitario).toFixed(2)} c/u
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-black text-brand-red flex-shrink-0 ml-4">
                        ${parseFloat(det.subtotal).toFixed(2)}
                      </span>
                    </div>

                    {/* Toppings breakdown */}
                    {det.toppings.length > 0 && (
                      <div className="border-t border-gray-200 pt-2">
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">
                          Extras
                        </p>
                        <div className="space-y-1.5">
                          {det.toppings.map((top) => (
                            <div key={top.idDetalle} className="flex items-center justify-between gap-2 pl-2">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="w-1.5 h-1.5 rounded-full bg-gray-300 flex-shrink-0" />
                                <p className="text-xs font-semibold text-gray-600 truncate">
                                  {top.nombreTopping}
                                </p>
                                <span className="text-[10px] text-gray-500 font-medium">
                                  (${parseFloat(top.precioExtra).toFixed(2)} c/u)
                                </span>
                              </div>
                              <span className="text-xs font-semibold text-gray-500">
                                ${parseFloat(top.subtotal).toFixed(2)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Item subtotal line */}
                    <div className="border-t border-gray-200 pt-2 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                                Subtotal ({det.cantidad} u.)
                      </span>
                      <span className="text-xs font-bold text-gray-600">
                        ${parseFloat(det.subtotal).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="border-t border-gray-100 px-6 py-4 space-y-2 bg-gray-50/80">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500 uppercase">Subtotal</span>
                  <span className="text-sm font-bold text-gray-600">
                    ${parseFloat(selectedOrder.subtotal).toFixed(2)}
                  </span>
                </div>
                {parseFloat(selectedOrder.descuento) > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-600 uppercase">Descuento</span>
                    <span className="text-sm font-bold text-emerald-600">
                      -${parseFloat(selectedOrder.descuento).toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                  <span className="text-sm font-black text-black uppercase">Total</span>
                  <span className="text-lg font-black text-brand-red">
                    ${parseFloat(selectedOrder.total).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Close button */}
              <div className="px-6 pb-4 pt-2 bg-gray-50/80">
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
    </motion.div>
  );
}
