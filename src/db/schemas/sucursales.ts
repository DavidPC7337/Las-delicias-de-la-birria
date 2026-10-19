import {
  mysqlTable,
  int,
  varchar,
  text,
  boolean,
  timestamp,
  bigint,
} from "drizzle-orm/mysql-core";
import { usuarios } from "./usuarios";
import { empresas } from "./empresas";

export const sucursales = mysqlTable("sucursal", {
  idSucursal: int("id_sucursal").primaryKey().autoincrement(),
  idEmpresa: int("id_empresa").references(() => empresas.idEmpresa, { onDelete: "cascade" }).notNull(),
  nombre: varchar("nombre", { length: 100 }).notNull(),
  whatsapp: varchar("whatsapp", { length: 15 }).notNull(),
  calle: varchar("calle", { length: 150 }).notNull(),
  colonia: varchar("colonia", { length: 100 }).notNull(),
  codigoPostal: varchar("codigo_postal", { length: 10 }).notNull(),
  urlMaps: text("url_maps"),
  estaActiva: boolean("esta_activa").default(true).notNull(),
  tiempoPreparacionMin: int("tiempo_preparacion_min").default(25).notNull(),
  minutosPorPedidoEnCola: int("minutos_por_pedido_en_cola").default(5).notNull(),
  createDate: timestamp("create_date").defaultNow().notNull(),
  createUserId: int("create_user_id").references(() => usuarios.idUsuario).notNull(),
  updateDate: timestamp("update_date").defaultNow().notNull(),
  updateUserId: int("update_user_id").references(() => usuarios.idUsuario).notNull(),
  rowId: bigint("row_id", { mode: "bigint" }),
});
