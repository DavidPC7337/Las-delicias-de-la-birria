// Compartido entre servidor (schema/Zod) y componentes, sin dependencias de servidor.
export const REPORTE_TIPOS = [
  "pedido_incorrecto",
  "pedido_tardio",
  "problema_pago",
  "problema_web",
  "otro",
] as const;

export const REPORTE_ESTADOS = ["pendiente", "en_revision", "resuelto"] as const;

export type ReporteTipo = (typeof REPORTE_TIPOS)[number];
export type ReporteEstado = (typeof REPORTE_ESTADOS)[number];

export const REPORTE_DESCRIPCION_MIN = 10;
export const REPORTE_DESCRIPCION_MAX = 1000;
export const REPORTE_RESPUESTA_MAX = 1000;
export const REPORTES_POR_HORA = 5;

export const tipoLabels: Record<ReporteTipo, string> = {
  pedido_incorrecto: "Pedido incorrecto",
  pedido_tardio: "Pedido tardío",
  problema_pago: "Problema con el pago",
  problema_web: "Problema con la web",
  otro: "Otro",
};

export const estadoLabels: Record<ReporteEstado, string> = {
  pendiente: "Pendiente",
  en_revision: "En revisión",
  resuelto: "Resuelto",
};

export const estadoStyles: Record<ReporteEstado, string> = {
  pendiente: "text-amber-600 bg-amber-50 border-amber-200",
  en_revision: "text-sky-600 bg-sky-50 border-sky-200",
  resuelto: "text-emerald-600 bg-emerald-50 border-emerald-200",
};
