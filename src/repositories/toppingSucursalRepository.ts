import { db } from "../db";
import { toppingSucursal, toppings } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findToppingsBySucursal = async (idSucursal: number) => {
  const rows = await db
    .select({ idTopping: toppingSucursal.idTopping })
    .from(toppingSucursal)
    .where(eq(toppingSucursal.idSucursal, idSucursal));
  return rows.map(r => r.idTopping);
};

export const findToppingsDisponiblesBySucursal = async (idSucursal: number): Promise<number[]> => {
  const allWithJunction = await db
    .select({ id: toppingSucursal.idTopping })
    .from(toppingSucursal);
  const junctionIds = new Set(allWithJunction.map(r => Number(r.id)));

  const allToppings = await db
    .select({ id: toppings.idTopping })
    .from(toppings);

  const sinRestriccion = allToppings
    .filter(t => !junctionIds.has(Number(t.id)))
    .map(t => Number(t.id));

  const asignados = (await findToppingsBySucursal(idSucursal)).map(Number);

  return [...new Set([...sinRestriccion, ...asignados])];
};

export const findSucursalesByTopping = async (idTopping: number) => {
  const rows = await db
    .select({ idSucursal: toppingSucursal.idSucursal })
    .from(toppingSucursal)
    .where(eq(toppingSucursal.idTopping, idTopping));
  return rows.map(r => r.idSucursal);
};

export const deleteToppingSucursalByTopping = async (idTopping: number) => {
  await db
    .delete(toppingSucursal)
    .where(eq(toppingSucursal.idTopping, idTopping));
};

export const insertToppingSucursal = async (
  idTopping: number,
  idSucursal: number,
  userId: number,
) => {
  await db.insert(toppingSucursal).values({
    idTopping,
    idSucursal,
    createUserId: userId,
    updateUserId: userId,
  });
};

export const setToppingSucursal = async (
  idTopping: number,
  idSucursales: number[],
  userId: number,
) => {
  await deleteToppingSucursalByTopping(idTopping);
  const validIds = idSucursales.map(Number).filter(id => !isNaN(id));
  if (validIds.length > 0) {
    await db.insert(toppingSucursal).values(
      validIds.map((idSucursal) => ({
        idTopping,
        idSucursal,
        createUserId: userId,
        updateUserId: userId,
      })),
    );
  }
};
