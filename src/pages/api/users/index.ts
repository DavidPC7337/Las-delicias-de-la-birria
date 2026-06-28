import type { APIRoute } from "astro";
import { getUsers, createUser } from "../../../services/usersServices";
import { createUserSchema } from "../../../schemas/userSchema";
import { successResponse, errorResponse } from "../../../lib/safeResponse";
import { toUserDTO } from "../../../mappers/user.mapper";

export const GET: APIRoute = async () => {
  const users = await getUsers();

  const dtoUsers = users.map(toUserDTO);

  return new Response(JSON.stringify(successResponse(dtoUsers)), {
    status: 200,
  });
};

export const POST: APIRoute = async ({ request }) => {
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

  const user = await createUser(result.data);

  if (!user) {
    return new Response(JSON.stringify(errorResponse("USER_CREATION_FAILED")), {
      status: 500,
    });
  }

  const dto = toUserDTO(user);

  return new Response(JSON.stringify(successResponse(dto)), { status: 201 });
};
