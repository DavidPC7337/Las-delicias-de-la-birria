import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  REPORTE_TIPOS,
  REPORTE_ESTADOS,
  REPORTE_RESPUESTA_MAX,
  tipoLabels,
  estadoLabels,
  estadoStyles,
  type ReporteEstado,
  type ReporteTipo,
} from "../../lib/reporteLabels";

type ReporteListItem = {
  id: number;
  tipo: ReporteTipo;
  idOrden: number | null;
  descripcion: string;
  estado: ReporteEstado;
  respuestaAdmin: string | null;
  createDate: string;
  updateDate: string;
  idCliente: number;
  nombreCliente: string;
};

type OrdenDetalle = {
  id: number;
  nombreSucursal: string;
  tipoEntrega: string;
  estadoOrden: string;
  metodoPago: string | null;
  pagoVerificado: boolean;
  total: string;
  createDate: string;
  entregaEstimada: string | null;
  detalles: { idDetalle: number; cantidad: number; nombreProducto: string | null; nombreCombo: string | null; subtotal: string }[];
};

type ReporteDetalle = Omit<ReporteListItem, "nombreCliente"> & {
  cliente: { nombreCompleto: string; correo: string; telefono: string };
  atendidoPor: string | null;
  orden: OrdenDetalle | null;
};

const selectClass =
  "px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-black focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all";

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const EstadoBadge = ({ estado }: { estado: ReporteEstado }) => (
  <span className={`inline-flex px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-full border whitespace-nowrap ${estadoStyles[estado]}`}>
    {estadoLabels[estado]}
  </span>
);

export default function Reportes({ onChanged }: { onChanged?: () => void }) {
  const [reportes, setReportes] = useState<ReporteListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState<ReporteEstado | "">("");
  const [filtroTipo, setFiltroTipo] = useState<ReporteTipo | "">("");

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [detalle, setDetalle] = useState<ReporteDetalle | null>(null);
  const [detalleLoading, setDetalleLoading] = useState(false);
  const [estadoEdit, setEstadoEdit] = useState<ReporteEstado>("pendiente");
  const [respuestaEdit, setRespuestaEdit] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const fetchReportes = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const params = new URLSearchParams();
      if (filtroEstado) params.set("estado", filtroEstado);
      if (filtroTipo) params.set("tipo", filtroTipo);
      const res = await fetch(`/api/admin/reportes?${params}`, { credentials: "include" });
      const json = await res.json();
      if (json.success) setReportes(json.data);
      else setLoadError(true);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [filtroEstado, filtroTipo]);

  useEffect(() => {
    fetchReportes();
  }, [fetchReportes]);

  useEffect(() => {
    if (selectedId === null) {
      setDetalle(null);
      return;
    }

    let cancelled = false;
    setDetalleLoading(true);
    setSaveError("");

    const fetchDetalle = async () => {
      try {
        const res = await fetch(`/api/admin/reportes/${selectedId}`, { credentials: "include" });
        const json = await res.json();
        if (!cancelled && json.success) {
          setDetalle(json.data);
          setEstadoEdit(json.data.estado);
          setRespuestaEdit(json.data.respuestaAdmin ?? "");
        }
      } catch {
        console.error("Error al obtener el reporte");
      } finally {
        if (!cancelled) setDetalleLoading(false);
      }
    };

    fetchDetalle();
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  const handleSave = async () => {
    if (!detalle) return;
    setSaving(true);
    setSaveError("");
    try {
      const res = await fetch(`/api/admin/reportes/${detalle.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ estado: estadoEdit, respuestaAdmin: respuestaEdit.trim() || null }),
      });
      const json = await res.json();
      if (json.success) {
        setDetalle(json.data);
        setReportes((prev) =>
          prev.map((r) =>
            r.id === detalle.id ? { ...r, estado: json.data.estado, respuestaAdmin: json.data.respuestaAdmin } : r,
          ),
        );
        onChanged?.();
        setSelectedId(null);
      } else {
        setSaveError(json.details?.[0]?.message ?? "No se pudo guardar el reporte.");
      }
    } catch {
      setSaveError("No se pudo guardar el reporte. Revisa tu conexión.");
    } finally {
      setSaving(false);
    }
  };

  const hasChanges =
    detalle !== null &&
    (estadoEdit !== detalle.estado || (respuestaEdit.trim() || null) !== (detalle.respuestaAdmin ?? null));

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 overflow-hidden">
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        <p className="text-sm text-gray-500 font-semibold">
          Reportes: <span className="text-black font-black">{reportes.length}</span>
        </p>
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <select
            aria-label="Filtrar por estado"
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value as ReporteEstado | "")}
            className={selectClass}
          >
            <option value="">Todos los estados</option>
            {REPORTE_ESTADOS.map((e) => (
              <option key={e} value={e}>{estadoLabels[e]}</option>
            ))}
          </select>
          <select
            aria-label="Filtrar por tipo"
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value as ReporteTipo | "")}
            className={selectClass}
          >
            <option value="">Todos los tipos</option>
            {REPORTE_TIPOS.map((t) => (
              <option key={t} value={t}>{tipoLabels[t]}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-gray-400">
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Cargando reportes...
            </div>
          </div>
        ) : loadError ? (
          <div className="text-center py-12 text-sm font-semibold text-brand-red">No se pudieron cargar los reportes</div>
        ) : reportes.length === 0 ? (
          <div className="text-center py-12 text-sm font-semibold text-gray-400">No hay reportes con estos filtros</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/80">
                  {["#", "Fecha", "Cliente", "Tipo", "Pedido", "Estado"].map((h) => (
                    <th key={h} className="px-4 py-3 text-[10px] font-black text-gray-500 uppercase tracking-wider whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {reportes.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => setSelectedId(r.id)}
                    onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSelectedId(r.id)}
                    tabIndex={0}
                    className="border-b border-gray-100 last:border-0 cursor-pointer hover:bg-brand-red/5 focus:outline-none focus:bg-brand-red/5 transition-colors"
                  >
                    <td className="px-4 py-3 text-sm font-black text-black">{r.id}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-gray-500 whitespace-nowrap">{formatDate(r.createDate)}</td>
                    <td className="px-4 py-3 text-sm font-bold text-black whitespace-nowrap">{r.nombreCliente}</td>
                    <td className="px-4 py-3 text-xs font-bold text-gray-600 whitespace-nowrap">{tipoLabels[r.tipo]}</td>
                    <td className="px-4 py-3 text-xs font-bold text-gray-500">{r.idOrden ? `#${r.idOrden}` : "—"}</td>
                    <td className="px-4 py-3"><EstadoBadge estado={r.estado} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal de detalle */}
      <AnimatePresence>
        {selectedId !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => setSelectedId(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              transition={{ type: "spring", duration: 0.5 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={`Reporte #${selectedId}`}
              className="relative w-full sm:max-w-2xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-gray-200/60 overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="flex items-start justify-between px-6 pt-6 pb-4 border-b border-gray-100">
                <div>
                  <h3 className="text-lg font-black text-black uppercase tracking-tight">Reporte #{selectedId}</h3>
                  {detalle && (
                    <p className="text-xs font-semibold text-gray-500 mt-0.5">
                      {tipoLabels[detalle.tipo]} · {formatDate(detalle.createDate)}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setSelectedId(null)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-all shrink-0"
                  aria-label="Cerrar"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {detalleLoading || !detalle ? (
                <div className="flex items-center justify-center py-16">
                  <div className="w-8 h-8 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <>
                  <div className="overflow-y-auto px-6 py-5 space-y-5 flex-1">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="p-3 rounded-xl bg-gray-50">
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Cliente</p>
                        <p className="text-sm font-black text-black">{detalle.cliente.nombreCompleto}</p>
                        <p className="text-xs font-semibold text-gray-500 break-all">{detalle.cliente.correo}</p>
                        <p className="text-xs font-semibold text-gray-500">{detalle.cliente.telefono}</p>
                      </div>
                      <div className="p-3 rounded-xl bg-gray-50">
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Estado actual</p>
                        <EstadoBadge estado={detalle.estado} />
                        {detalle.atendidoPor && (
                          <p className="text-xs font-semibold text-gray-500 mt-2">
                            Atendido por {detalle.atendidoPor} · {formatDate(detalle.updateDate)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Descripción</p>
                      <p className="text-sm text-gray-800 font-medium whitespace-pre-line break-words">{detalle.descripcion}</p>
                    </div>

                    {detalle.idOrden && (
                      <div className="p-4 rounded-xl bg-indigo-50/80 border border-indigo-100">
                        <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider mb-2">Pedido relacionado</p>
                        {detalle.orden ? (
                          <>
                            <div className="flex flex-wrap items-center gap-2 mb-3">
                              <span className="text-sm font-black text-indigo-700">#{detalle.orden.id}</span>
                              {[
                                detalle.orden.estadoOrden,
                                detalle.orden.tipoEntrega,
                                detalle.orden.nombreSucursal,
                                detalle.orden.metodoPago ?? "Sin método de pago",
                                detalle.orden.pagoVerificado ? "Pago verificado" : "Pago sin verificar",
                              ].map((tag) => (
                                <span key={tag} className="text-[10px] font-bold text-gray-600 bg-white px-2.5 py-1 rounded-full">
                                  {tag}
                                </span>
                              ))}
                            </div>
                            <p className="text-xs font-semibold text-gray-500 mb-2">
                              Creado {formatDate(detalle.orden.createDate)}
                              {detalle.orden.entregaEstimada && ` · Entrega estimada ${formatDate(detalle.orden.entregaEstimada)}`}
                            </p>
                            <ul className="space-y-1 mb-2">
                              {detalle.orden.detalles.map((d) => (
                                <li key={d.idDetalle} className="flex justify-between gap-3 text-xs font-semibold text-gray-700">
                                  <span className="truncate">{d.cantidad}x {d.nombreProducto ?? d.nombreCombo}</span>
                                  <span className="shrink-0">${parseFloat(d.subtotal).toFixed(2)}</span>
                                </li>
                              ))}
                            </ul>
                            <div className="flex justify-between pt-2 border-t border-indigo-100">
                              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total</span>
                              <span className="text-sm font-black text-black">${parseFloat(detalle.orden.total).toFixed(2)}</span>
                            </div>
                          </>
                        ) : (
                          <p className="text-xs font-semibold text-gray-500">El pedido #{detalle.idOrden} ya no existe.</p>
                        )}
                      </div>
                    )}

                    <div className="space-y-4 pt-4 border-t border-gray-100">
                      <div>
                        <label htmlFor="reporte-estado" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                          Cambiar estado
                        </label>
                        <select
                          id="reporte-estado"
                          value={estadoEdit}
                          onChange={(e) => setEstadoEdit(e.target.value as ReporteEstado)}
                          className={`${selectClass} w-full`}
                        >
                          {REPORTE_ESTADOS.map((e) => (
                            <option key={e} value={e}>{estadoLabels[e]}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="reporte-respuesta" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                          Respuesta al cliente
                        </label>
                        <textarea
                          id="reporte-respuesta"
                          value={respuestaEdit}
                          onChange={(e) => setRespuestaEdit(e.target.value)}
                          maxLength={REPORTE_RESPUESTA_MAX}
                          rows={4}
                          placeholder="El cliente verá esta respuesta en «Mis reportes»"
                          className="w-full px-4 py-3 text-sm font-semibold text-black bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red transition-all placeholder:text-gray-300 resize-y"
                        />
                        <p className="mt-1 text-[11px] font-semibold text-gray-400 text-right">
                          {respuestaEdit.length}/{REPORTE_RESPUESTA_MAX}
                        </p>
                      </div>
                      {saveError && (
                        <p role="alert" className="px-4 py-3 text-sm font-semibold text-brand-red bg-brand-red/5 border border-brand-red/20 rounded-xl">
                          {saveError}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/80 flex justify-end gap-3">
                    <button
                      onClick={() => setSelectedId(null)}
                      className="px-5 py-2.5 text-xs font-black uppercase tracking-wider text-gray-500 rounded-xl hover:bg-gray-100 transition-all"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={saving || !hasChanges}
                      className="px-6 py-2.5 text-xs font-black uppercase tracking-wider text-white bg-brand-red rounded-xl hover:bg-red-700 transition-all shadow-md shadow-brand-red/20 disabled:bg-red-300 disabled:cursor-not-allowed"
                    >
                      {saving ? "Guardando..." : "Guardar"}
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
