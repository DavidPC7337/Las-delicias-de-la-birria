import {
  pgTable,
  bigserial,
  integer,
  numeric,
  varchar,
  timestamp,
} from "drizzle-orm/pg-core";
import { sucursales } from "./sucursales";
import { clientes } from "./clientes";
import { direccionesClientes } from "./direccionesClientes";
import { mesas } from "./mesas";
import { usuarios } from "./usuarios";
import { promociones } from "./promociones";

export const ordenes = pgTable("ordenes", {
  idOrden: bigserial("id_orden", { mode: "number" }).primaryKey(),

  idSucursal: integer("id_sucursal")
    .references(() => sucursales.idSucursal)
    .notNull(),

  idCliente: integer("id_cliente")
    .references(() => clientes.idCliente)
    .notNull(),

  idDireccion: integer("id_direccion")
    .references(() => direccionesClientes.idDireccion),

  idMesa: integer("id_mesa")
    .references(() => mesas.idMesa),

  idRepartidor: integer("id_repartidor")
    .references(() => usuarios.idUsuario),

  idPromocion: integer("id_promocion")
    .references(() => promociones.idPromocion, { onDelete: "set null" }),

  subtotal: numeric("subtotal", { precision: 10, scale: 2 }).notNull(),

  descuento: numeric("descuento", { precision: 10, scale: 2 }).default("0").notNull(),

  total: numeric("total", { precision: 10, scale: 2 }).notNull(),

  tipoEntrega: varchar("tipo_entrega", { length: 30 }).notNull(),

  estadoOrden: varchar("estado_orden", { length: 30 }).default("Recibida").notNull(),

  metodoPago: varchar("metodo_pago", { length: 20 }),

  pagaCon: numeric("paga_con", { precision: 10, scale: 2 }),

  numeroComensales: integer("numero_comensales").default(1).notNull(),

  createDate: timestamp("create_date").defaultNow().notNull(),

  createUserId: integer("create_user_id")
    .references(() => usuarios.idUsuario)
    .notNull(),

  updateDate: timestamp("update_date").defaultNow().notNull(),

  updateUserId: integer("update_user_id")
    .references(() => usuarios.idUsuario)
    .notNull(),

  rowId: bigserial("row_id", { mode: "bigint" }).notNull(),
});
