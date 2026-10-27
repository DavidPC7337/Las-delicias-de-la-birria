import { db } from "../db";
import { reportes, clientes, ordenes, usuarios } from "../db/schemas";
import { and, count, desc, eq, min, sql } from "drizzle-orm";
import type { ReporteEstado, ReporteTipo } from "../lib/reporteLabels";

export const findReportesByClientId = async (idCliente: number) => {
  return db
    .select()
    .from(reportes)
    .where(eq(reportes.idCliente, idCliente))
    .orderBy(desc(reportes.createDate), desc(reportes.idReporte));
};

export const findAllReportes = async (filters: { estado?: ReporteEstado; tipo?: ReporteTipo }) => {
  const conditions = [];
  if (filters.estado) conditions.push(eq(reportes.estado, filters.estado));
  if (filters.tipo) conditions.push(eq(reportes.tipo, filters.tipo));

  return db
    .select({
      reporte: reportes,
      nombreCliente: clientes.nombre,
      apellidoCliente: clientes.apellidoPaterno,
    })
    .from(reportes)
    .innerJoin(clientes, eq(clientes.idCliente, reportes.idCliente))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(reportes.createDate), desc(reportes.idReporte));
};

export const findReporteDetailById = async (idReporte: number) => {
  const [row] = await db
    .select({
      reporte: reportes,
      cliente: {
        nombre: clientes.nombre,
        apellidoPaterno: clientes.apellidoPaterno,
        apellidoMaterno: clientes.apellidoMaterno,
        correo: clientes.correo,
        telefono: clientes.telefono,
      },
      nombreAdmin: usuarios.nombre,
    })
    .from(reportes)
    .innerJoin(clientes, eq(clientes.idCliente, reportes.idCliente))
    .leftJoin(usuarios, eq(usuarios.idUsuario, reportes.updateUserId))
    .where(eq(reportes.idReporte, idReporte));
  return row ?? null;
};

export const countReportesPendientes = async () => {
  const [row] = await db
    .select({ total: count() })
    .from(reportes)
    .where(eq(reportes.estado, "pendiente"));
  return row?.total ?? 0;
};

export const updateReporteById = async (
  idReporte: number,
  data: { estado?: ReporteEstado; respuestaAdmin?: string | null; updateUserId: number },
) => {
  await db
    .update(reportes)
    .set({ ...data, updateDate: new Date() })
    .where(eq(reportes.idReporte, idReporte));
};

type InsertResult =
  | { ok: true; idReporte: number }
  | { ok: false; reason: "ORDER_NOT_FOUND" }
  | { ok: false; reason: "RATE_LIMITED"; retryAfterSeconds: number };

// Conteo e inserción en la misma transacción, con la fila del cliente bloqueada
// (FOR UPDATE): dos envíos simultáneos no pueden pasar el límite a la vez.
export const insertReporteWithLimit = async (
  data: { idCliente: number; idOrden: number | null; tipo: ReporteTipo; descripcion: string },
  maxPorHora: number,
): Promise<InsertResult> => {
  return db.transaction(async (tx) => {
    await tx
      .select({ id: clientes.idCliente })
      .from(clientes)
      .where(eq(clientes.idCliente, data.idCliente))
      .for("update");

    // Se usa el reloj de MySQL (NOW()) para que coincida con create_date.
    const [recent] = await tx
      .select({
        total: count(),
        oldestSeconds: min(sql<number>`TIMESTAMPDIFF(SECOND, ${reportes.createDate}, NOW())`),
      })
      .from(reportes)
      .where(
        and(
          eq(reportes.idCliente, data.idCliente),
          sql`${reportes.createDate} > NOW() - INTERVAL 1 HOUR`,
        ),
      );

    if ((recent?.total ?? 0) >= maxPorHora) {
      // Se libera un cupo cuando el reporte más antiguo de la ventana cumple una hora.
      const elapsed = Number(recent?.oldestSeconds ?? 0);
      return { ok: false, reason: "RATE_LIMITED", retryAfterSeconds: Math.max(60, 3600 - elapsed) };
    }

    if (data.idOrden !== null) {
      // La orden debe existir Y pertenecer al cliente; si no, mismo error para
      // no revelar si existe una orden de otra persona con ese id.
      const [orden] = await tx
        .select({ id: ordenes.idOrden })
        .from(ordenes)
        .where(and(eq(ordenes.idOrden, data.idOrden), eq(ordenes.idCliente, data.idCliente)));
      if (!orden) return { ok: false, reason: "ORDER_NOT_FOUND" };
    }

    const [result] = await tx.insert(reportes).values(data).$returningId();
    return { ok: true, idReporte: result.idReporte };
  });
};

export const findReporteById = async (idReporte: number) => {
  const [row] = await db.select().from(reportes).where(eq(reportes.idReporte, idReporte));
  return row ?? null;
};
