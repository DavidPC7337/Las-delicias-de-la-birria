import { db } from "../db";
import { usuarios } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findAllUsers = async () => {
  return db.select().from(usuarios);
};

export const findUserById = async (id: number) => {
  const [user] = await db
    .select()
    .from(usuarios)
    .where(eq(usuarios.idUsuario, id));

  return user;
};

export const insertUser = async (data: {
  nombre: string;
  correo: string;
  passwordHash: string;
  rol: string;
}) => {
  const [result] = await db.insert(usuarios).values(data).$returningId();
  const [user] = await db.select().from(usuarios).where(eq(usuarios.idUsuario, result.idUsuario));
  return user;
};

export const updateUserById = async (id: number, data: Record<string, unknown>) => {
  await db
    .update(usuarios)
    .set(data)
    .where(eq(usuarios.idUsuario, id));
  const [updated] = await db.select().from(usuarios).where(eq(usuarios.idUsuario, id));
  return updated;
};

export const updatePasswordById = async (id: number, passwordHash: string) => {
  return db
    .update(usuarios)
    .set({
      passwordHash,
      debeCambiarContrasena: false,
      updateDate: new Date(),
      updateUserId: id,
    })
    .where(eq(usuarios.idUsuario, id));
};

export const resetPasswordById = async (id: number, passwordHash: string) => {
  return db
    .update(usuarios)
    .set({
      passwordHash,
      debeCambiarContrasena: true,
      updateDate: new Date(),
      updateUserId: id,
    })
    .where(eq(usuarios.idUsuario, id));
};

export const findUserByEmail = async (correo: string) => {
  const [user] = await db
    .select()
    .from(usuarios)
    .where(eq(usuarios.correo, correo));
  return user;
};
