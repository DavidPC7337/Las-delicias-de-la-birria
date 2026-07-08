import { db } from "../db";
import { productoSucursal, productos } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findProductosBySucursal = async (idSucursal: number) => {
  const rows = await db
    .select({ idProducto: productoSucursal.idProducto })
    .from(productoSucursal)
    .where(eq(productoSucursal.idSucursal, idSucursal));
  return rows.map(r => r.idProducto);
};

export const findProductosDisponiblesBySucursal = async (idSucursal: number): Promise<number[]> => {
  const allWithJunction = await db
    .select({ id: productoSucursal.idProducto })
    .from(productoSucursal);
  const junctionIds = new Set(allWithJunction.map(r => Number(r.id)));

  const allProducts = await db
    .select({ id: productos.idProducto })
    .from(productos);

  const sinRestriccion = allProducts
    .filter(p => !junctionIds.has(Number(p.id)))
    .map(p => Number(p.id));

  const asignados = (await findProductosBySucursal(idSucursal)).map(Number);

  return [...new Set([...sinRestriccion, ...asignados])];
};

export const findSucursalesByProducto = async (idProducto: number) => {
  const rows = await db
    .select({ idSucursal: productoSucursal.idSucursal })
    .from(productoSucursal)
    .where(eq(productoSucursal.idProducto, idProducto));
  return rows.map(r => r.idSucursal);
};

export const deleteProductoSucursalByProducto = async (idProducto: number) => {
  await db
    .delete(productoSucursal)
    .where(eq(productoSucursal.idProducto, idProducto));
};

export const insertProductoSucursal = async (
  idProducto: number,
  idSucursal: number,
  userId: number,
) => {
  await db.insert(productoSucursal).values({
    idProducto,
    idSucursal,
    createUserId: userId,
    updateUserId: userId,
  });
};

export const setProductoSucursal = async (
  idProducto: number,
  idSucursales: number[],
  userId: number,
) => {
  await deleteProductoSucursalByProducto(idProducto);
  const validIds = idSucursales.map(Number).filter(id => !isNaN(id));
  if (validIds.length > 0) {
    await db.insert(productoSucursal).values(
      validIds.map((idSucursal) => ({
        idProducto,
        idSucursal,
        createUserId: userId,
        updateUserId: userId,
      })),
    );
  }
};
