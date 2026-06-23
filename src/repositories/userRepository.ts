// repositories/usersRepository.ts
import { db } from "../db";
import { usuarios } from "../db/schemas";
import { eq } from "drizzle-orm";

export const findAllUsers = async () => {
  return await db.select().from(usuarios);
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
  const [user] = await db.insert(usuarios).values(data).returning();

  return user;
};

export const updateUserById = async (id: number, data: any) => {
  const [updated] = await db
    .update(usuarios)
    .set(data)
    .where(eq(usuarios.idUsuario, id))
    .returning();

  return updated;
};

export const updatePasswordById = async (id: number, passwordHash: string) => {
  return await db
    .update(usuarios)
    .set({
      passwordHash,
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
