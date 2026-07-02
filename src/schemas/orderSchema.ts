import { z } from "zod";

const tipoEntregaSchema = z.enum(["Domicilio", "Para Llevar", "Comensal Mesa"]);

const estadoOrdenSchema = z.enum([
  "Recibida",
  "En Preparacion",
  "Lista",
  "Enviada",
  "En Camino",
  "Entregada",
  "Cancelada",
]);

const detalleToppingSchema = z.object({
  idTopping: z.number().int().positive(),
  cantidad: z.number().int().positive().default(1),
  precioUnitario: z.string().or(z.number()).optional(),
});

const detalleItemSchema = z.object({
  idProducto: z.number().int().positive().optional().nullable(),
  idCombo: z.number().int().positive().optional().nullable(),
  cantidad: z.number().int().positive().default(1),
  precioUnitario: z.string().or(z.number()),
  toppings: z.array(detalleToppingSchema).optional(),
}).refine(
  (data) => data.idProducto || data.idCombo,
  { message: "Debe especificar idProducto o idCombo" },
);

export const createOrderSchema = z.object({
  idSucursal: z.number().int().positive("La sucursal es requerida"),
  idCliente: z.number().int().positive("El cliente es requerido"),
  idDireccion: z.number().int().positive().optional().nullable(),
  idMesa: z.number().int().positive().optional().nullable(),
  idRepartidor: z.number().int().positive().optional().nullable(),
  idPromocion: z.number().int().positive().optional().nullable(),
  tipoEntrega: tipoEntregaSchema,
  numeroComensales: z.number().int().positive().default(1),
  detalles: z.array(detalleItemSchema).min(1, "Debe agregar al menos un detalle"),
});

export const updateOrderSchema = z.object({
  idDireccion: z.number().int().positive().optional().nullable(),
  idMesa: z.number().int().positive().optional().nullable(),
  idRepartidor: z.number().int().positive().optional().nullable(),
  idPromocion: z.number().int().positive().optional().nullable(),
  subtotal: z.string().or(z.number()).optional(),
  descuento: z.string().or(z.number()).optional(),
  total: z.string().or(z.number()).optional(),
  tipoEntrega: tipoEntregaSchema.optional(),
  numeroComensales: z.number().int().positive().optional(),
});

export const updateOrderStatusSchema = z.object({
  estadoOrden: estadoOrdenSchema,
});
