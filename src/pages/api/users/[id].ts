export const prerender = false;
import type { APIRoute } from "astro";
import { getUserById, updateUserData } from "../../../services/usersServices";
import { updateUserSchema } from "../../../schemas/userSchema";
import { authMiddleware } from "../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../middlewares/rolMiddleware";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { toUserDTO } from "../../../mappers/user.mapper";
import { findUserByEmail } from "../../../repositories/userRepository";

export const GET: APIRoute = async ({ request, params }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse(auth.error ?? "NO_AUTHORIZED")), {
      status: 401,
    });
  }
  if (!roleMiddleware(auth.payload, ["Administrador"])) {
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), {
      status: 403,
    });
  }

  const id = Number(params.id);

  if (isNaN(id)) {
    return new Response(JSON.stringify(errorResponse("INVALID_ID")), {
      status: 400,
    });
  }

  const user = await getUserById(id);

  if (!user) {
    return new Response(JSON.stringify(errorResponse("USER_NOT_FOUND")), {
      status: 404,
    });
  }

  const dto = toUserDTO(user);

  return new Response(JSON.stringify(successResponse(dto)), {
    status: 200,
  });
};

export const PATCH: APIRoute = async ({ request, params }) => {
  const auth = authMiddleware(request);

  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse(auth.error ?? "NO_AUTHORIZED")), {
      status: 401,
    });
  }

  const userAuth = auth.payload;

  if (!roleMiddleware(userAuth, ["Administrador"])) {
    return new Response(JSON.stringify(errorResponse("UNAUTHORIZED")), {
      status: 403,
    });
  }

  const id = Number(params.id);

  if (isNaN(id)) {
    return new Response(JSON.stringify(errorResponse("INVALID_ID")), {
      status: 400,
    });
  }

  const body = await request.json();
  const result = updateUserSchema.safeParse(body);

  if (!result.success) {
    return new Response(JSON.stringify(errorResponse("VALIDATION_ERROR", result.error.issues)), {
      status: 400,
    });
  }

  if (result.data.correo) {
    const existing = await findUserByEmail(result.data.correo);
    if (existing && existing.idUsuario !== id) {
      return new Response(JSON.stringify(errorResponse("EMAIL_EXISTS")), {
        status: 409,
      });
    }
  }

  try {
    const updated = await updateUserData(id, result.data);

    if (!updated.success) {
      return new Response(JSON.stringify(errorResponse(updated.error)), {
        status: 404,
      });
    }

    const dto = toUserDTO({ idUsuario: updated.data.id, nombre: updated.data.nombre, correo: updated.data.correo, rol: updated.data.rol, estaActivo: updated.data.estaActivo });

    return new Response(JSON.stringify(successResponse(dto)), { status: 200 });
  } catch (err) {
    console.error("Error al actualizar usuario:", err);
    return new Response(JSON.stringify(errorResponse("USER_UPDATE_FAILED")), {
      status: 500,
    });
  }
};
