export const prerender = false;
import type { APIRoute } from "astro";
import { z } from "zod";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { safeSerialize } from "../../../lib/serialize";
import { db } from "../../../db";
import { categorias } from "../../../db/schemas";
import { eq } from "drizzle-orm";
import { authMiddleware } from "../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../middlewares/rolMiddleware";

const createCategorySchema = z.object({
  nombre: z.string().trim().min(1, "El nombre es requerido").max(100),
  descripcion: z.string().trim().optional(),
  tipoCategoria: z.enum(["comida", "bebida"]).default("comida"),
});

export const GET: APIRoute = async ({ request }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), {
      status: 401,
    });
  }
  if (!roleMiddleware(auth.payload, ["Administrador"])) {
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), {
      status: 403,
    });
  }

  const all = await db.select().from(categorias).orderBy(categorias.nombre);

  return new Response(JSON.stringify(successResponse(safeSerialize(all))), { status: 200 });
};

export const POST: APIRoute = async ({ request }) => {
  const auth = authMiddleware(request);
  if (!auth.valid) {
    return new Response(JSON.stringify(errorResponse("NO_AUTHORIZED")), {
      status: 401,
    });
  }
  if (!roleMiddleware(auth.payload, ["Administrador"])) {
    return new Response(JSON.stringify(errorResponse("FORBIDDEN")), {
      status: 403,
    });
  }

  const body = await request.json();
  const result = createCategorySchema.safeParse(body);

  if (!result.success) {
    return new Response(
      JSON.stringify(errorResponse("VALIDATION_ERROR", result.error.issues)),
      { status: 400 },
    );
  }

  const { nombre, descripcion, tipoCategoria } = result.data;

  try {
    await db
      .insert(categorias)
      .values({
        nombre,
        descripcion: descripcion ?? null,
        tipoCategoria,
        createUserId: auth.payload.id,
        updateUserId: auth.payload.id,
      });

    const [category] = await db
      .select()
      .from(categorias)
      .where(eq(categorias.nombre, nombre));

    return new Response(JSON.stringify(successResponse(safeSerialize(category))), {
      status: 201,
    });
  } catch (err: unknown) {
    const pgErr = err as { code?: string; message?: string; detail?: string };
    if (pgErr?.code === "23505" || pgErr?.code === "ER_DUP_ENTRY") {
      return new Response(
        JSON.stringify(errorResponse("CATEGORY_ALREADY_EXISTS")),
        { status: 409 },
      );
    }
    const message = pgErr?.message || pgErr?.detail || String(err);
    return new Response(
      JSON.stringify(errorResponse("INTERNAL_ERROR", { message })),
      { status: 500 },
    );
  }
};
