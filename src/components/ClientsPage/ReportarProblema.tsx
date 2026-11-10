import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import {
  REPORTE_TIPOS,
  REPORTE_DESCRIPCION_MIN,
  REPORTE_DESCRIPCION_MAX,
  tipoLabels,
  type ReporteTipo,
} from "../../lib/reporteLabels";

type OrderOption = {
  id: number;
  total: string;
  createDate: string;
  estadoOrden: string;
};

const inputClass =
  "w-full px-4 py-3 text-sm font-semibold text-black bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red transition-all placeholder:text-gray-300";

const errorMessages: Record<string, string> = {
  ORDER_NOT_FOUND: "El pedido seleccionado no es válido.",
  FORBIDDEN: "Tu sesión no tiene permiso para enviar reportes.",
  NO_TOKEN: "Tu sesión expiró. Vuelve a iniciar sesión.",
  INVALID_TOKEN: "Tu sesión expiró. Vuelve a iniciar sesión.",
};

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" });

export default function ReportarProblema({ onNavigate }: { onNavigate: (s: string) => void }) {
  const [orders, setOrders] = useState<OrderOption[]>([]);
  const [tipo, setTipo] = useState<ReporteTipo | "">("");
  const [idOrden, setIdOrden] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // /api/orders ya devuelve solo los pedidos del cliente autenticado;
    // el servidor vuelve a validar la pertenencia al crear el reporte.
    const fetchOrders = async () => {
      try {
        const res = await fetch("/api/orders", { credentials: "include" });
        const json = await res.json();
        if (json.success) setOrders(json.data);
      } catch {
        console.error("Error al obtener pedidos");
      }
    };
    fetchOrders();
  }, []);

  const descripcionLength = descripcion.trim().length;

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setError("");

    if (!tipo) {
      setError("Selecciona el tipo de problema.");
      return;
    }
    if (descripcionLength < REPORTE_DESCRIPCION_MIN || descripcionLength > REPORTE_DESCRIPCION_MAX) {
      setError(`La descripción debe tener entre ${REPORTE_DESCRIPCION_MIN} y ${REPORTE_DESCRIPCION_MAX} caracteres.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reportes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          tipo,
          idOrden: idOrden ? Number(idOrden) : null,
          descripcion: descripcion.trim(),
        }),
      });
      const json = await res.json();

      if (json.success) {
        onNavigate("mis-reportes");
        return;
      }

      if (json.error === "RATE_LIMITED") {
        const minutes = Math.ceil((json.details?.retryAfterSeconds ?? 3600) / 60);
        setError(`Alcanzaste el límite de 5 reportes por hora. Intenta de nuevo en ${minutes} min.`);
      } else if (json.error === "VALIDATION_ERROR") {
        setError(json.details?.[0]?.message ?? "Revisa los datos del formulario.");
      } else {
        setError(errorMessages[json.error] ?? "No se pudo enviar el reporte. Intenta de nuevo.");
      }
    } catch {
      setError("No se pudo enviar el reporte. Revisa tu conexión.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-8 relative max-w-2xl mx-auto"
    >
      <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-transparent via-brand-red to-transparent rounded-t-2xl" />

      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-brand-red/10 flex items-center justify-center">
          <svg className="w-5 h-5 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={1.8} stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        </div>
        <div>
          <h3 className="text-sm font-black text-black uppercase tracking-wider">Reportar un problema</h3>
          <p className="text-xs text-gray-500 font-semibold tracking-wide">
            Cuéntanos qué pasó y te responderemos lo antes posible
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        <div>
          <label htmlFor="reporte-tipo" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
            Tipo de problema
          </label>
          <select
            id="reporte-tipo"
            value={tipo}
            onChange={(e) => setTipo(e.target.value as ReporteTipo)}
            className={inputClass}
            required
          >
            <option value="" disabled>Selecciona una opción</option>
            {REPORTE_TIPOS.map((t) => (
              <option key={t} value={t}>{tipoLabels[t]}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="reporte-orden" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
            Pedido relacionado{" "}
            <span className="normal-case font-semibold text-gray-400">(opcional)</span>
          </label>
          <select
            id="reporte-orden"
            value={idOrden}
            onChange={(e) => setIdOrden(e.target.value)}
            className={inputClass}
          >
            <option value="">Ninguno</option>
            {orders.map((o) => (
              <option key={o.id} value={o.id}>
                Pedido #{o.id} · {formatDate(o.createDate)} · ${parseFloat(o.total).toFixed(2)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="reporte-descripcion" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
            Descripción
          </label>
          <textarea
            id="reporte-descripcion"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            maxLength={REPORTE_DESCRIPCION_MAX}
            rows={6}
            placeholder="Describe el problema con el mayor detalle posible"
            className={`${inputClass} resize-y`}
            required
          />
          <p className={`mt-1.5 text-[11px] font-semibold text-right ${
            descripcionLength > 0 && descripcionLength < REPORTE_DESCRIPCION_MIN ? "text-brand-red" : "text-gray-400"
          }`}>
            {descripcionLength}/{REPORTE_DESCRIPCION_MAX}
            {descripcionLength > 0 && descripcionLength < REPORTE_DESCRIPCION_MIN && ` · mínimo ${REPORTE_DESCRIPCION_MIN}`}
          </p>
        </div>

        {error && (
          <p role="alert" className="px-4 py-3 text-sm font-semibold text-brand-red bg-brand-red/5 border border-brand-red/20 rounded-xl">
            {error}
          </p>
        )}

        <div className="pt-4 border-t border-gray-100">
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-10 py-3.5 text-white text-sm font-black uppercase tracking-wider rounded-xl transition-all shadow-lg disabled:cursor-not-allowed bg-brand-red hover:bg-red-700 shadow-brand-red/20 disabled:bg-red-300"
          >
            {submitting ? "Enviando..." : "Enviar reporte"}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
