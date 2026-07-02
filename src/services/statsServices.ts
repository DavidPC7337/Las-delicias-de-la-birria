import { db } from "../db";
import { sql, count, sum, desc, eq, and, ne } from "drizzle-orm";
import { ordenes, clientes, detalleOrdenes, productos, categorias } from "../db/schemas";

export const getMonthlySales = async () => {
  const year = new Date().getFullYear();
  const result = await db
    .select({
      month: sql<string>`DATE_TRUNC('month', ${ordenes.createDate})::date`,
      total: sum(ordenes.total).mapWith(Number),
    })
    .from(ordenes)
    .where(
      and(
        sql`EXTRACT(YEAR FROM ${ordenes.createDate}) = ${year}`,
        ne(ordenes.estadoOrden, "Cancelada"),
      ),
    )
    .groupBy(sql`DATE_TRUNC('month', ${ordenes.createDate})`)
    .orderBy(sql`DATE_TRUNC('month', ${ordenes.createDate})`);

  return result.map((r) => ({
    month: new Date(r.month).toLocaleString("es-MX", { month: "short" }),
    total: r.total ?? 0,
  }));
};

export const getSalesByCategory = async () => {
  const result = await db
    .select({
      category: categorias.nombre,
      total: sum(detalleOrdenes.subtotal).mapWith(Number),
    })
    .from(detalleOrdenes)
    .innerJoin(productos, eq(productos.idProducto, detalleOrdenes.idProducto))
    .innerJoin(categorias, eq(categorias.idCategoria, productos.idCategoria))
    .innerJoin(ordenes, eq(ordenes.idOrden, detalleOrdenes.idOrden))
    .where(ne(ordenes.estadoOrden, "Cancelada"))
    .groupBy(categorias.nombre)
    .orderBy(desc(sql`SUM(${detalleOrdenes.subtotal})`));

  return result.map((r) => ({
    category: r.category,
    total: r.total ?? 0,
  }));
};

export const getOrdersByStatus = async () => {
  const result = await db
    .select({
      status: ordenes.estadoOrden,
      count: count().mapWith(Number),
    })
    .from(ordenes)
    .groupBy(ordenes.estadoOrden)
    .orderBy(desc(count()));

  return result.map((r) => ({
    status: r.status,
    count: r.count ?? 0,
  }));
};

export const getClientsPerMonth = async () => {
  const year = new Date().getFullYear();
  const result = await db
    .select({
      month: sql<string>`DATE_TRUNC('month', ${clientes.createDate})::date`,
      count: count().mapWith(Number),
    })
    .from(clientes)
    .where(sql`EXTRACT(YEAR FROM ${clientes.createDate}) = ${year}`)
    .groupBy(sql`DATE_TRUNC('month', ${clientes.createDate})`)
    .orderBy(sql`DATE_TRUNC('month', ${clientes.createDate})`);

  return result.map((r) => ({
    month: new Date(r.month).toLocaleString("es-MX", { month: "short" }),
    count: r.count ?? 0,
  }));
};

export const getTopProducts = async () => {
  const result = await db
    .select({
      name: productos.nombre,
      quantity: sum(detalleOrdenes.cantidad).mapWith(Number),
      total: sum(detalleOrdenes.subtotal).mapWith(Number),
    })
    .from(detalleOrdenes)
    .innerJoin(productos, eq(productos.idProducto, detalleOrdenes.idProducto))
    .innerJoin(ordenes, eq(ordenes.idOrden, detalleOrdenes.idOrden))
    .where(
      and(
        ne(ordenes.estadoOrden, "Cancelada"),
        sql`${detalleOrdenes.idProducto} IS NOT NULL`,
      ),
    )
    .groupBy(productos.nombre)
    .orderBy(desc(sql`SUM(${detalleOrdenes.cantidad})`))
    .limit(5);

  return result.map((r) => ({
    name: r.name,
    quantity: r.quantity ?? 0,
    total: r.total ?? 0,
  }));
};

export const getSummary = async () => {
  const year = new Date().getFullYear();

  const [totalSales] = await db
    .select({
      total: sum(ordenes.total).mapWith(Number),
    })
    .from(ordenes)
    .where(
      and(
        sql`EXTRACT(YEAR FROM ${ordenes.createDate}) = ${year}`,
        ne(ordenes.estadoOrden, "Cancelada"),
      ),
    );

  const [totalOrders] = await db
    .select({
      count: count().mapWith(Number),
    })
    .from(ordenes)
    .where(sql`EXTRACT(YEAR FROM ${ordenes.createDate}) = ${year}`);

  const [totalClients] = await db
    .select({
      count: count().mapWith(Number),
    })
    .from(clientes)
    .where(sql`EXTRACT(YEAR FROM ${clientes.createDate}) = ${year}`);

  const [totalProducts] = await db
    .select({
      count: count().mapWith(Number),
    })
    .from(productos);

  return {
    totalSales: totalSales?.total ?? 0,
    totalOrders: totalOrders?.count ?? 0,
    totalClients: totalClients?.count ?? 0,
    totalProducts: totalProducts?.count ?? 0,
  };
};
