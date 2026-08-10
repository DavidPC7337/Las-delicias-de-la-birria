export const prerender = false;
import type { APIRoute } from "astro";
import { getUsers, createUser } from "../../../services/usersServices";
import { createUserSchema } from "../../../schemas/userSchema";
import { successResponse, errorResponse } from "../../../lib/safeResponse";
import { toUserDTO } from "../../../mappers/user.mapper";
import { findUserByEmail } from "../../../repositories/userRepository";
import { authMiddleware } from "../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../middlewares/rolMiddleware";

export const GET: APIRoute = async ({ request }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse(auth.error)), {
      status: 401,
    });
  }
  if (!roleMiddleware(auth.payload, ["Administrador"])) {
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), {
      status: 403,
    });
  }

  const users = await getUsers();

  const dtoUsers = users.map(toUserDTO);

  return new Response(JSON.stringify(successResponse(dtoUsers)), {
    status: 200,
  });
};

export const POST: APIRoute = async ({ request }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse(auth.error)), {
      status: 401,
    });
  }
  if (!roleMiddleware(auth.payload, ["Administrador"])) {
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), {
      status: 403,
    });
  }

  const body = await request.json();
  const result = createUserSchema.safeParse(body);

  if (!result.success) {
    return new Response(
      JSON.stringify(errorResponse("VALIDATION_ERROR", result.error.issues)),
      {
        status: 400,
      },
    );
  }

  const existing = await findUserByEmail(result.data.correo);
  if (existing) {
    return new Response(JSON.stringify(errorResponse("EMAIL_EXISTS")), {
      status: 409,
    });
  }

  try {
    const user = await createUser(result.data);

    if (!user) {
      return new Response(JSON.stringify(errorResponse("USER_CREATION_FAILED")), {
        status: 500,
      });
    }

    const dto = toUserDTO(user);

    return new Response(JSON.stringify(successResponse(dto)), { status: 201 });
  } catch (err) {
    console.error("Error al crear usuario:", err);
    return new Response(JSON.stringify(errorResponse("USER_CREATION_FAILED")), {
      status: 500,
    });
  }
};