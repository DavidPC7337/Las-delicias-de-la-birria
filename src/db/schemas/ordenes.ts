import {
  mysqlTable,
  int,
  varchar,
  decimal,
  timestamp,
  datetime,
  bigint,
  boolean,
} from "drizzle-orm/mysql-core";
import { sucursales } from "./sucursales";
import { clientes } from "./clientes";
import { direccionesClientes } from "./direccionesClientes";
import { mesas } from "./mesas";
import { usuarios } from "./usuarios";
import { promociones } from "./promociones";

export const ordenes = mysqlTable("ordenes", {
  idOrden: bigint("id_orden", { mode: "number" }).primaryKey().autoincrement(),
  idSucursal: int("id_sucursal").references(() => sucursales.idSucursal).notNull(),
  idCliente: int("id_cliente").references(() => clientes.idCliente).notNull(),
  idDireccion: int("id_direccion").references(() => direccionesClientes.idDireccion),
  idMesa: int("id_mesa").references(() => mesas.idMesa),
  idRepartidor: int("id_repartidor").references(() => usuarios.idUsuario),
  idPromocion: int("id_promocion").references(() => promociones.idPromocion, { onDelete: "set null" }),
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  descuento: decimal("descuento", { precision: 10, scale: 2 }).default("0").notNull(),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
  tipoEntrega: varchar("tipo_entrega", { length: 30 }).notNull(),
  estadoOrden: varchar("estado_orden", { length: 30 }).default("Recibida").notNull(),
  metodoPago: varchar("metodo_pago", { length: 20 }),
  pagaCon: decimal("paga_con", { precision: 10, scale: 2 }),
  pagoVerificado: boolean("pago_verificado").default(true).notNull(),
  numeroComensales: int("numero_comensales").default(1).notNull(),
  // Límite superior del rango que se le muestra al cliente.
  entregaEstimada: datetime("entrega_estimada"),
  createDate: timestamp("create_date").defaultNow().notNull(),
  createUserId: int("create_user_id").references(() => usuarios.idUsuario).notNull(),
  updateDate: timestamp("update_date").defaultNow().notNull(),
  updateUserId: int("update_user_id").references(() => usuarios.idUsuario).notNull(),
  fechaEstado: timestamp("fecha_estado").defaultNow().notNull(),
  rowId: bigint("row_id", { mode: "bigint" }),
});
