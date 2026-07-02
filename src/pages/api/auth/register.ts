import type { APIRoute } from "astro";
import { registerSchema } from "../../../schemas/authSchema";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { createClient } from "../../../services/clientsServices";
import { findClientByEmail } from "../../../repositories/clientRespository";
import { generateToken } from "../../../lib/jwt";
import { safeSerialize } from "../../../lib/serialize";

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json();

  const resultSchema = registerSchema.safeParse(body);

  if (!resultSchema.success) {
    return new Response(
      JSON.stringify(errorResponse("VALIDATION_ERROR", resultSchema.error.issues)),
      { status: 400 },
    );
  }

  const { confirmPassword: _, ...data } = resultSchema.data;

  const existing = await findClientByEmail(data.correo);
  if (existing) {
    return new Response(
      JSON.stringify(errorResponse("DUPLICATE_EMAIL")),
      { status: 409 },
    );
  }

  const client = await createClient(data, 1);

  const token = generateToken({ id: client.idCliente, accountType: "client" });

  return new Response(
    JSON.stringify(
      successResponse(
        safeSerialize({
          token,
          user: {
            id: client.idCliente,
            nombre: client.nombre,
            correo: client.correo,
          },
        }),
      ),
    ),
    { status: 201 },
  );
};
