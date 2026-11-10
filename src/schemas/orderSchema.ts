import { z } from "zod";

const tipoEntregaSchema = z.enum(["Domicilio", "Para Llevar", "Comensal Mesa"]);

const numeroComensalesSchema = z
  .number({ error: "Indica cuántos comensales son." })
  .int("El número de comensales debe ser un número entero.")
  .min(1, "Debe haber al menos 1 comensal.")
  .max(20, "El máximo es de 20 comensales.");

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
});

export const createOrderSchema = z.object({
  idSucursal: z.number().int().positive("La sucursal es requerida"),
  // Opcional: para un cliente se toma del JWT; el personal debe indicarlo.
  idCliente: z.number().int().positive("El cliente es requerido").optional(),
  idDireccion: z.number().int().positive().optional().nullable(),
  idMesa: z.number().int().positive().optional().nullable(),
  idRepartidor: z.number().int().positive().optional().nullable(),
  idPromocion: z.number().int().positive().optional().nullable(),
  tipoEntrega: tipoEntregaSchema,
  numeroComensales: numeroComensalesSchema,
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
  numeroComensales: numeroComensalesSchema.optional(),
});

const metodoPagoEnum = z.enum(["efectivo", "transferencia", "tarjeta"]);

export const updateOrderPaymentSchema = z.object({
  metodoPago: metodoPagoEnum,
  pagaCon: z.number().positive().optional().nullable(),
});

export const updateOrderStatusSchema = z.object({
  estadoOrden: estadoOrdenSchema,
});

const guestDireccionSchema = z.object({
  calle: z.string().min(1, "La calle es requerida"),
  numeroExterior: z.string().min(1, "El número exterior es requerido"),
  numeroInterior: z.string().optional(),
  colonia: z.string().min(1, "La colonia es requerida"),
  codigoPostal: z.string().optional(),
});

const guestItemToppingSchema = z.object({
  idTopping: z.number().int().positive(),
  precioExtra: z.number().min(0).optional(),
});

const guestItemDetalleSchema = z.object({
  idProducto: z.number().int().positive().optional().nullable(),
  idCombo: z.number().int().positive().optional().nullable(),
  nombreProducto: z.string().optional(),
  cantidad: z.number().int().positive(),
  precioProducto: z.number().min(0).optional(),
  toppings: z.array(guestItemToppingSchema).optional(),
});

const guestItemSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  price: z.number().min(0),
  quantity: z.number().int().positive(),
  isCombo: z.boolean().optional(),
  isPromo: z.boolean().optional(),
  detalles: z.array(guestItemDetalleSchema).optional(),
  selectedToppings: z.array(guestItemToppingSchema).optional(),
});

export const guestOrderSchema = z.object({
  items: z.array(guestItemSchema).min(1, "Debe agregar al menos un producto"),
  tipoEntrega: z.string().default("A Domicilio"),
  idSucursal: z.number().int().positive().default(1),
  nombre: z.string().min(1, "El nombre es requerido").max(100),
  telefono: z.string().min(10, "El teléfono debe tener al menos 10 dígitos").max(15),
  numeroComensales: numeroComensalesSchema,
  direccion: guestDireccionSchema,
});
