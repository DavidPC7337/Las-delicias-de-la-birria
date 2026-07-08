import { db } from "../db";
import { comboSucursal, combos } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findCombosBySucursal = async (idSucursal: number) => {
  const rows = await db
    .select({ idCombo: comboSucursal.idCombo })
    .from(comboSucursal)
    .where(eq(comboSucursal.idSucursal, idSucursal));
  return rows.map(r => r.idCombo);
};

export const findCombosDisponiblesBySucursal = async (idSucursal: number): Promise<number[]> => {
  const allWithJunction = await db
    .select({ id: comboSucursal.idCombo })
    .from(comboSucursal);
  const junctionIds = new Set(allWithJunction.map(r => Number(r.id)));

  const allCombos = await db
    .select({ id: combos.idCombo })
    .from(combos);

  const sinRestriccion = allCombos
    .filter(c => !junctionIds.has(Number(c.id)))
    .map(c => Number(c.id));

  const asignados = (await findCombosBySucursal(idSucursal)).map(Number);

  return [...new Set([...sinRestriccion, ...asignados])];
};

export const findSucursalesByCombo = async (idCombo: number) => {
  const rows = await db
    .select({ idSucursal: comboSucursal.idSucursal })
    .from(comboSucursal)
    .where(eq(comboSucursal.idCombo, idCombo));
  return rows.map(r => r.idSucursal);
};

export const deleteComboSucursalByCombo = async (idCombo: number) => {
  await db
    .delete(comboSucursal)
    .where(eq(comboSucursal.idCombo, idCombo));
};

export const insertComboSucursal = async (
  idCombo: number,
  idSucursal: number,
  userId: number,
) => {
  await db.insert(comboSucursal).values({
    idCombo,
    idSucursal,
    createUserId: userId,
    updateUserId: userId,
  });
};

export const setComboSucursal = async (
  idCombo: number,
  idSucursales: number[],
  userId: number,
) => {
  await deleteComboSucursalByCombo(idCombo);
  const validIds = idSucursales.map(Number).filter(id => !isNaN(id));
  if (validIds.length > 0) {
    await db.insert(comboSucursal).values(
      validIds.map((idSucursal) => ({
        idCombo,
        idSucursal,
        createUserId: userId,
        updateUserId: userId,
      })),
    );
  }
};
