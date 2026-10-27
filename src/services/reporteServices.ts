import type { z } from "zod";
import {
  findReportesByClientId,
  findAllReportes,
  findReporteById,
  findReporteDetailById,
  countReportesPendientes,
  updateReporteById,
  insertReporteWithLimit,
} from "../repositories/reporteRepository";
import { getOrderById } from "./orderServices";
import { logger } from "./loggerService";
import { REPORTES_POR_HORA } from "../lib/reporteLabels";
import type { createReporteSchema, updateReporteSchema, reporteFiltersSchema } from "../schemas/reporteSchema";

type ReporteRow = NonNullable<Awaited<ReturnType<typeof findReporteById>>>;

// Lo que ve el cliente: sin update_user_id ni datos internos.
const toReporteDTO = (r: ReporteRow) => ({
  id: r.idReporte,
  tipo: r.tipo,
  idOrden: r.idOrden ?? null,
  descripcion: r.descripcion,
  estado: r.estado,
  respuestaAdmin: r.respuestaAdmin ?? null,
  createDate: r.createDate,
  updateDate: r.updateDate,
});

export const getMisReportes = async (idCliente: number) => {
  const rows = await findReportesByClientId(idCliente);
  return rows.map(toReporteDTO);
};

export const createReporte = async (
  idCliente: number,
  data: z.infer<typeof createReporteSchema>,
) => {
  const result = await insertReporteWithLimit(
    {
      idCliente,
      idOrden: data.idOrden ?? null,
      tipo: data.tipo,
      descripcion: data.descripcion,
    },
    REPORTES_POR_HORA,
  );

  if (!result.ok) {
    logger.warn("Reporte rechazado", { idCliente, reason: result.reason });
    return result.reason === "RATE_LIMITED"
      ? { success: false as const, error: result.reason, retryAfterSeconds: result.retryAfterSeconds }
      : { success: false as const, error: result.reason };
  }

  const created = await findReporteById(result.idReporte);
  logger.info("Reporte creado", { idCliente, idReporte: result.idReporte });
  return { success: true as const, data: toReporteDTO(created!) };
};

export const getReportesAdmin = async (filters: z.infer<typeof reporteFiltersSchema>) => {
  const rows = await findAllReportes(filters);
  return rows.map(({ reporte, nombreCliente, apellidoCliente }) => ({
    ...toReporteDTO(reporte),
    idCliente: reporte.idCliente,
    nombreCliente: `${nombreCliente} ${apellidoCliente}`.trim(),
  }));
};

export const getPendientesCount = () => countReportesPendientes();

export const getReporteDetailAdmin = async (idReporte: number) => {
  const row = await findReporteDetailById(idReporte);
  if (!row) return null;

  const { reporte, cliente, nombreAdmin } = row;
  const orden = reporte.idOrden ? await getOrderById(reporte.idOrden) : null;

  return {
    ...toReporteDTO(reporte),
    idCliente: reporte.idCliente,
    cliente: {
      nombreCompleto: [cliente.nombre, cliente.apellidoPaterno, cliente.apellidoMaterno].filter(Boolean).join(" "),
      correo: cliente.correo,
      telefono: cliente.telefono,
    },
    atendidoPor: nombreAdmin ?? null,
    orden,
  };
};

export const updateReporteAdmin = async (
  idReporte: number,
  adminId: number,
  data: z.infer<typeof updateReporteSchema>,
) => {
  const existing = await findReporteById(idReporte);
  if (!existing) return null;

  await updateReporteById(idReporte, {
    ...(data.estado !== undefined && { estado: data.estado }),
    // Respuesta vacía se guarda como null.
    ...(data.respuestaAdmin !== undefined && { respuestaAdmin: data.respuestaAdmin || null }),
    updateUserId: adminId,
  });

  logger.info("Reporte actualizado", { idReporte, adminId, estado: data.estado });
  return getReporteDetailAdmin(idReporte);
};
