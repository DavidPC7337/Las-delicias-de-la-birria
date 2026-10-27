import {
  mysqlTable,
  mysqlEnum,
  int,
  bigint,
  varchar,
  timestamp,
  index,
  check,
} from "drizzle-orm/mysql-core";
import { sql } from "drizzle-orm";
import { clientes } from "./clientes";
import { ordenes } from "./ordenes";
import { usuarios } from "./usuarios";
import { REPORTE_ESTADOS, REPORTE_TIPOS } from "../../lib/reporteLabels";

export const reportes = mysqlTable(
  "reportes",
  {
    idReporte: int("id_reporte").primaryKey().autoincrement(),
    idCliente: int("id_cliente").references(() => clientes.idCliente).notNull(),
    // Si se borra la orden el reporte se conserva sin la referencia.
    idOrden: bigint("id_orden", { mode: "number" }).references(() => ordenes.idOrden, { onDelete: "set null" }),
    tipo: mysqlEnum("tipo", REPORTE_TIPOS).notNull(),
    descripcion: varchar("descripcion", { length: 1000 }).notNull(),
    estado: mysqlEnum("estado", REPORTE_ESTADOS).default("pendiente").notNull(),
    respuestaAdmin: varchar("respuesta_admin", { length: 1000 }),
    createDate: timestamp("create_date").defaultNow().notNull(),
    updateDate: timestamp("update_date").defaultNow().notNull(),
    // Admin que modificó el reporte; null mientras nadie lo ha atendido.
    // bigint porque usuarios.id_usuario es bigint (MySQL exige el mismo tipo en la FK).
    updateUserId: bigint("update_user_id", { mode: "number" }).references(() => usuarios.idUsuario),
  },
  (t) => [
    // "Mis reportes" y el conteo del límite por hora.
    index("reportes_cliente_fecha_idx").on(t.idCliente, t.createDate),
    // Filtros del panel admin y contador de pendientes.
    index("reportes_estado_fecha_idx").on(t.estado, t.createDate),
    // Sin calificar con la tabla: MySQL no acepta `reportes`.`col` dentro de un CHECK.
    check("reportes_descripcion_longitud", sql.raw("char_length(`descripcion`) BETWEEN 10 AND 1000")),
  ],
);
