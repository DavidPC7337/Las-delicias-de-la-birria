export const prerender = false;
import type { APIRoute } from "astro";
import { errorResponse, successResponse } from "../../lib/safeResponse";
import { uploadImage } from "../../lib/upload";
import { authMiddleware } from "../../middlewares/authMiddleware";
import { roleMiddleware } from "../../middlewares/rolMiddleware";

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

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return new Response(
      JSON.stringify(errorResponse("INVALID_FORM_DATA")),
      { status: 400 },
    );
  }

  const file = formData.get("image") as File | null;

  if (!file || !(file instanceof File) || file.size === 0) {
    return new Response(
      JSON.stringify(errorResponse("IMAGE_REQUIRED")),
      { status: 400 },
    );
  }

  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
  if (!allowedTypes.includes(file.type)) {
    return new Response(
      JSON.stringify(errorResponse("INVALID_IMAGE_TYPE")),
      { status: 400 },
    );
  }

  if (file.size > 5 * 1024 * 1024) {
    return new Response(
      JSON.stringify(errorResponse("IMAGE_TOO_LARGE", { maxSize: "5MB" })),
      { status: 400 },
    );
  }

  try {
    const url = await uploadImage(file);
    return new Response(JSON.stringify(successResponse({ url })), {
      status: 200,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return new Response(
      JSON.stringify(errorResponse("UPLOAD_FAILED", { message })),
      { status: 500 },
    );
  }
};
