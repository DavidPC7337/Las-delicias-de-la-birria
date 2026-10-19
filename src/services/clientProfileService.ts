import sharp from "sharp";
import type { z } from "zod";
import {
  findClientById,
  updateClientProfile,
} from "../repositories/clientRespository";
import type { updateOwnProfileSchema } from "../schemas/clientSchema";
import { deleteImage, uploadImageBuffer } from "../lib/upload";
import { logger } from "./loggerService";

const AVATAR_SIZE = 256;
const AVATAR_FOLDER = "las-delicias/avatars";
// El MIME lo manda el navegador y se puede falsear; sharp lee el formato real.
const ALLOWED_FORMATS = ["jpeg", "png", "webp"];

type ClientRow = NonNullable<Awaited<ReturnType<typeof findClientById>>>;

export type ClientProfileDTO = {
  nombreVisible: string | null;
  telefono: string;
  preferencias: string | null;
  fotoUrl: string | null;
};

export const toClientProfileDTO = (client: ClientRow): ClientProfileDTO => ({
  nombreVisible: client.nombreVisible ?? null,
  telefono: client.telefono,
  preferencias: client.preferencias ?? null,
  fotoUrl: client.fotoUrl ?? null,
});

export const updateOwnProfile = async (
  idCliente: number,
  data: z.infer<typeof updateOwnProfileSchema>,
) => {
  const updated = await updateClientProfile(idCliente, data);
  if (!updated) return { success: false as const, error: "CLIENT_NOT_FOUND" };
  return { success: true as const, data: toClientProfileDTO(updated) };
};

const toAvatarWebp = async (file: File): Promise<Buffer | null> => {
  const input = Buffer.from(await file.arrayBuffer());

  try {
    // limitInputPixels evita que una imagen gigantesca agote la memoria.
    const image = sharp(input, { limitInputPixels: 40_000_000 });
    const { format } = await image.metadata();
    if (!format || !ALLOWED_FORMATS.includes(format)) return null;

    return await image
      .rotate() // respeta la orientación EXIF de fotos de celular
      .resize(AVATAR_SIZE, AVATAR_SIZE, { fit: "cover", position: "attention" })
      .webp({ quality: 85 })
      .toBuffer(); // sharp no copia metadatos (ej. GPS) salvo que se pida
  } catch {
    return null;
  }
};

const deleteOldPhoto = async (publicId: string | null | undefined) => {
  if (!publicId) return;
  try {
    await deleteImage(publicId);
  } catch (err) {
    // No se revierte el cambio: la foto nueva ya está guardada.
    logger.warn("No se pudo borrar la foto anterior de Cloudinary", {
      publicId,
      error: err instanceof Error ? err.message : String(err),
    });
  }
};

export const replaceProfilePhoto = async (idCliente: number, file: File) => {
  const current = await findClientById(idCliente);
  if (!current) return { success: false as const, error: "CLIENT_NOT_FOUND" };

  const avatar = await toAvatarWebp(file);
  if (!avatar) return { success: false as const, error: "INVALID_IMAGE" };

  const uploaded = await uploadImageBuffer(avatar, AVATAR_FOLDER);

  let updated: ClientRow | undefined;
  try {
    updated = await updateClientProfile(idCliente, {
      fotoUrl: uploaded.url,
      fotoPublicId: uploaded.publicId,
    });
  } catch (err) {
    // Si no se pudo guardar en la base, no dejamos la imagen huérfana.
    await deleteOldPhoto(uploaded.publicId);
    throw err;
  }

  if (!updated) return { success: false as const, error: "CLIENT_NOT_FOUND" };

  await deleteOldPhoto(current.fotoPublicId);

  return { success: true as const, data: toClientProfileDTO(updated) };
};

export const removeProfilePhoto = async (idCliente: number) => {
  const current = await findClientById(idCliente);
  if (!current) return { success: false as const, error: "CLIENT_NOT_FOUND" };

  const updated = await updateClientProfile(idCliente, {
    fotoUrl: null,
    fotoPublicId: null,
  });
  if (!updated) return { success: false as const, error: "CLIENT_NOT_FOUND" };

  await deleteOldPhoto(current.fotoPublicId);

  return { success: true as const, data: toClientProfileDTO(updated) };
};
