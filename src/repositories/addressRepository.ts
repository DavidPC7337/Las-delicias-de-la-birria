import { db } from "../db";
import { clientes, direccionesClientes } from "../db/schemas";
import { and, asc, count, desc, eq, ne } from "drizzle-orm";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

type AddressData = {
  aliasDireccion?: string | null;
  calle: string;
  numeroExterior: string;
  numeroInterior?: string | null;
  colonia: string;
  codigoPostal: string;
  referencias?: string | null;
  urlMaps?: string | null;
};

// Principal primero y luego por antigüedad: "la siguiente" de la lista es la
// que hereda la principal si se borra la actual.
export const findAddressesByClientId = async (idCliente: number) => {
  return db
    .select()
    .from(direccionesClientes)
    .where(eq(direccionesClientes.idCliente, idCliente))
    .orderBy(desc(direccionesClientes.esPrincipal), asc(direccionesClientes.createDate), asc(direccionesClientes.idDireccion));
};

export const findAddressById = async (idDireccion: number) => {
  const [address] = await db
    .select()
    .from(direccionesClientes)
    .where(eq(direccionesClientes.idDireccion, idDireccion));

  return address;
};

// Búsqueda acotada al dueño: una dirección de otro cliente se trata como inexistente.
export const findClientAddress = async (idCliente: number, idDireccion: number) => {
  const [address] = await db
    .select()
    .from(direccionesClientes)
    .where(and(eq(direccionesClientes.idDireccion, idDireccion), eq(direccionesClientes.idCliente, idCliente)));

  return address ?? null;
};

// Serializa las operaciones de un mismo cliente (límite y principal única).
const lockClient = (tx: Tx, idCliente: number) =>
  tx.select({ id: clientes.idCliente }).from(clientes).where(eq(clientes.idCliente, idCliente)).for("update");

const clearPrincipal = (tx: Tx, idCliente: number) =>
  tx
    .update(direccionesClientes)
    .set({ esPrincipal: false })
    .where(and(eq(direccionesClientes.idCliente, idCliente), eq(direccionesClientes.esPrincipal, true)));

type InsertResult =
  | { ok: true; idDireccion: number }
  | { ok: false; reason: "LIMIT_REACHED" };

export const insertAddressForClient = async (
  idCliente: number,
  data: AddressData & { esPrincipal: boolean },
  auditUserId: number,
  maxDirecciones: number,
): Promise<InsertResult> => {
  return db.transaction(async (tx) => {
    await lockClient(tx, idCliente);

    const [{ total }] = await tx
      .select({ total: count() })
      .from(direccionesClientes)
      .where(eq(direccionesClientes.idCliente, idCliente));

    if (total >= maxDirecciones) return { ok: false, reason: "LIMIT_REACHED" };

    // La primera dirección siempre es la principal.
    const esPrincipal = data.esPrincipal || total === 0;
    if (esPrincipal) await clearPrincipal(tx, idCliente);

    const [result] = await tx
      .insert(direccionesClientes)
      .values({ ...data, idCliente, esPrincipal, createUserId: auditUserId, updateUserId: auditUserId })
      .$returningId();

    return { ok: true, idDireccion: result.idDireccion };
  });
};

export const updateAddressForClient = async (
  idCliente: number,
  idDireccion: number,
  data: Partial<AddressData>,
  auditUserId: number,
) => {
  const result = await db
    .update(direccionesClientes)
    .set({ ...data, updateDate: new Date(), updateUserId: auditUserId })
    .where(and(eq(direccionesClientes.idDireccion, idDireccion), eq(direccionesClientes.idCliente, idCliente)));

  return result[0].affectedRows > 0;
};

export const setPrincipalForClient = async (idCliente: number, idDireccion: number, auditUserId: number) => {
  return db.transaction(async (tx) => {
    await lockClient(tx, idCliente);

    const [address] = await tx
      .select({ id: direccionesClientes.idDireccion })
      .from(direccionesClientes)
      .where(and(eq(direccionesClientes.idDireccion, idDireccion), eq(direccionesClientes.idCliente, idCliente)));
    if (!address) return false;

    // Primero se quita la actual: el índice único no permite dos a la vez.
    await clearPrincipal(tx, idCliente);
    await tx
      .update(direccionesClientes)
      .set({ esPrincipal: true, updateDate: new Date(), updateUserId: auditUserId })
      .where(eq(direccionesClientes.idDireccion, idDireccion));
    return true;
  });
};

// Borrado real: las órdenes conservan su copia y la FK deja id_direccion en null.
// Si era la principal, la hereda la más antigua de las que quedan.
export const deleteAddressForClient = async (idCliente: number, idDireccion: number) => {
  return db.transaction(async (tx) => {
    await lockClient(tx, idCliente);

    const [address] = await tx
      .select()
      .from(direccionesClientes)
      .where(and(eq(direccionesClientes.idDireccion, idDireccion), eq(direccionesClientes.idCliente, idCliente)));
    if (!address) return false;

    await tx.delete(direccionesClientes).where(eq(direccionesClientes.idDireccion, idDireccion));

    if (address.esPrincipal) {
      const [next] = await tx
        .select({ id: direccionesClientes.idDireccion })
        .from(direccionesClientes)
        .where(and(eq(direccionesClientes.idCliente, idCliente), ne(direccionesClientes.idDireccion, idDireccion)))
        .orderBy(asc(direccionesClientes.createDate), asc(direccionesClientes.idDireccion))
        .limit(1);
      if (next) {
        await tx
          .update(direccionesClientes)
          .set({ esPrincipal: true })
          .where(eq(direccionesClientes.idDireccion, next.id));
      }
    }
    return true;
  });
};

// Usado por el pedido de invitado: un cliente recién creado, sin direcciones.
export const insertAddress = async (data: AddressData & {
  idCliente: number;
  esPrincipal: boolean;
  createUserId: number;
  updateUserId: number;
}) => {
  const [result] = await db.insert(direccionesClientes).values(data).$returningId();
  return findAddressById(result.idDireccion);
};
