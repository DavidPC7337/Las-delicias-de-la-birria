import { db } from "../db";
import { promocionSucursal, promociones } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findPromocionesBySucursal = async (idSucursal: number) => {
  const rows = await db
    .select({ idPromocion: promocionSucursal.idPromocion })
    .from(promocionSucursal)
    .where(eq(promocionSucursal.idSucursal, idSucursal));
  return rows.map(r => r.idPromocion);
};

export const findPromocionesDisponiblesBySucursal = async (idSucursal: number): Promise<number[]> => {
  const allWithJunction = await db
    .select({ id: promocionSucursal.idPromocion })
    .from(promocionSucursal);
  const junctionIds = new Set(allWithJunction.map(r => Number(r.id)));

  const allPromos = await db
    .select({ id: promociones.idPromocion })
    .from(promociones);

  const sinRestriccion = allPromos
    .filter(p => !junctionIds.has(Number(p.id)))
    .map(p => Number(p.id));

  const asignados = (await findPromocionesBySucursal(idSucursal)).map(Number);

  return [...new Set([...sinRestriccion, ...asignados])];
};

export const findSucursalesByPromocion = async (idPromocion: number) => {
  const rows = await db
    .select({ idSucursal: promocionSucursal.idSucursal })
    .from(promocionSucursal)
    .where(eq(promocionSucursal.idPromocion, idPromocion));
  return rows.map(r => r.idSucursal);
};

export const deletePromocionSucursalByPromocion = async (idPromocion: number) => {
  await db
    .delete(promocionSucursal)
    .where(eq(promocionSucursal.idPromocion, idPromocion));
};

export const setPromocionSucursal = async (
  idPromocion: number,
  idSucursales: number[],
  userId: number,
) => {
  await deletePromocionSucursalByPromocion(idPromocion);
  const validIds = idSucursales.map(Number).filter(id => !isNaN(id));
  if (validIds.length > 0) {
    await db.insert(promocionSucursal).values(
      validIds.map((idSucursal) => ({
        idPromocion,
        idSucursal,
        createUserId: userId,
        updateUserId: userId,
      })),
    );
  }
};
