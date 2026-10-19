export const prerender = false;
import type { APIRoute } from "astro";
import { authMiddleware } from "../../../../middlewares/authMiddleware";
import { errorResponse, successResponse } from "../../../../lib/safeResponse";
import {
  PROFILE_PHOTO_MAX_BYTES,
  profilePhotoSchema,
} from "../../../../schemas/clientSchema";
import {
  removeProfilePhoto,
  replaceProfilePhoto,
} from "../../../../services/clientProfileService";
import { logger } from "../../../../services/loggerService";

// Margen para los encabezados del multipart además de la imagen.
const MAX_BODY_BYTES = PROFILE_PHOTO_MAX_BYTES + 64 * 1024;

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status });

// El id siempre sale del JWT: no hay id en la URL ni se lee del formulario.
const requireClient = (request: Request) => {
  const auth = authMiddleware(request);
  if (!auth.valid) return { ok: false as const, response: json(errorResponse(auth.error), 401) };
  if (auth.payload.accountType !== "client") {
    return { ok: false as const, response: json(errorResponse("FORBIDDEN"), 403) };
  }
  return { ok: true as const, idCliente: auth.payload.id };
};

export const POST: APIRoute = async ({ request }) => {
  const auth = requireClient(request);
  if (!auth.ok) return auth.response;

  // Corta antes de leer el cuerpo si el navegador ya avisa que es muy grande.
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_BODY_BYTES) {
    return json(
      errorResponse("VALIDATION_ERROR", [
        { path: ["foto"], message: "La imagen no puede pesar más de 2 MB." },
      ]),
      413,
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return json(errorResponse("INVALID_FORM_DATA"), 400);
  }

  const parsed = profilePhotoSchema.safeParse(formData.get("foto"));
  if (!parsed.success) {
    return json(errorResponse("VALIDATION_ERROR", parsed.error.issues), 400);
  }

  try {
    const result = await replaceProfilePhoto(auth.idCliente, parsed.data);
    if (!result.success) {
      if (result.error === "INVALID_IMAGE") {
        return json(
          errorResponse("VALIDATION_ERROR", [
            {
              path: ["foto"],
              message: "El archivo no es una imagen JPG, PNG o WEBP válida.",
            },
          ]),
          400,
        );
      }
      return json(errorResponse(result.error), 404);
    }
    return json(successResponse(result.data), 200);
  } catch (err) {
    logger.error("Error al subir la foto de perfil", {
      idCliente: auth.idCliente,
      error: err instanceof Error ? err.message : String(err),
    });
    return json(errorResponse("UPLOAD_FAILED"), 500);
  }
};

export const DELETE: APIRoute = async ({ request }) => {
  const auth = requireClient(request);
  if (!auth.ok) return auth.response;

  const result = await removeProfilePhoto(auth.idCliente);
  if (!result.success) return json(errorResponse(result.error), 404);

  return json(successResponse(result.data), 200);
};
