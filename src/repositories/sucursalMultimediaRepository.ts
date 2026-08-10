import { db } from "../db";
import { sucursalMultimedia } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findMultimediaBySucursalId = async (idSucursal: number) => {
  return db
    .select()
    .from(sucursalMultimedia)
    .where(eq(sucursalMultimedia.idSucursal, idSucursal));
};

export const insertSucursalMultimedia = async (data: {
  idSucursal: number;
  nombre: string;
  descripcion?: string | null;
  tipoArchivo: string;
  urlRecurso: string;
  altText?: string | null;
  esPrincipal?: boolean;
  createUserId: number;
  updateUserId: number;
}) => {
  await db.insert(sucursalMultimedia).values(data);
};

export const deleteMultimediaBySucursalId = async (idSucursal: number) => {
  await db
    .delete(sucursalMultimedia)
    .where(eq(sucursalMultimedia.idSucursal, idSucursal));
};
