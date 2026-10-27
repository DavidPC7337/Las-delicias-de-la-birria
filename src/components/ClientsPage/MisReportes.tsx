import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { estadoLabels, estadoStyles, tipoLabels, type ReporteEstado, type ReporteTipo } from "../../lib/reporteLabels";

type Reporte = {
  id: number;
  tipo: ReporteTipo;
  idOrden: number | null;
  descripcion: string;
  estado: ReporteEstado;
  respuestaAdmin: string | null;
  createDate: string;
  updateDate: string;
};

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function MisReportes({ onNavigate }: { onNavigate: (s: string) => void }) {
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchReportes = async () => {
      try {
        const res = await fetch("/api/reportes", { credentials: "include" });
        const json = await res.json();
        if (json.success) setReportes(json.data);
        else setError(true);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchReportes();
  }, []);

  if (loading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
        <div className="w-10 h-10 border-2 border-brand-red border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm font-bold text-gray-500">Cargando reportes...</p>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <p className="text-sm text-gray-500 font-semibold">
          Reportes enviados: <span className="text-black font-black">{reportes.length}</span>
        </p>
        <button
          onClick={() => onNavigate("reportar")}
          className="px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white bg-brand-red rounded-xl hover:bg-red-700 transition-all shadow-md shadow-brand-red/20"
        >
          Nuevo reporte
        </button>
      </div>

      {error ? (
        <p role="alert" className="px-4 py-3 text-sm font-semibold text-brand-red bg-brand-red/5 border border-brand-red/20 rounded-xl">
          No se pudieron cargar tus reportes. Intenta de nuevo más tarde.
        </p>
      ) : reportes.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-8 md:p-12 text-center">
          <svg className="w-16 h-16 text-gray-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke-width={1} stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
          </svg>
          <p className="text-sm font-bold text-gray-500">No has enviado reportes</p>
          <p className="text-xs text-gray-500 font-semibold mt-1">Si tienes algún problema, cuéntanos y te ayudaremos</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {reportes.map((r, i) => (
            <motion.article
              key={r.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-5"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="min-w-0">
                  <h4 className="text-sm font-black text-black uppercase tracking-tight">
                    Reporte #{r.id} · {tipoLabels[r.tipo]}
                  </h4>
                  <p className="text-xs font-semibold text-gray-500">{formatDate(r.createDate)}</p>
                </div>
                <span className={`inline-flex shrink-0 px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-full border ${estadoStyles[r.estado]}`}>
                  {estadoLabels[r.estado]}
                </span>
              </div>

              {r.idOrden && (
                <span className="inline-flex text-[10px] font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full mb-3">
                  Pedido #{r.idOrden}
                </span>
              )}

              <p className="text-sm text-gray-700 font-medium whitespace-pre-line break-words">{r.descripcion}</p>

              <div className="mt-4 pt-3 border-t border-gray-100">
                {r.respuestaAdmin ? (
                  <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-100">
                    <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-1">Respuesta del restaurante</p>
                    <p className="text-sm font-semibold text-gray-800 whitespace-pre-line break-words">{r.respuestaAdmin}</p>
                  </div>
                ) : (
                  <p className="text-xs font-semibold text-gray-400">Aún no hay respuesta del restaurante.</p>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </motion.div>
  );
}
