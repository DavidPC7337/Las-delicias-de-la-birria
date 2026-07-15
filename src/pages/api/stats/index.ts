export const prerender = false;
import type { APIRoute } from "astro";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { safeSerialize } from "../../../lib/serialize";
import { authMiddleware } from "../../../middlewares/authMiddleware";
import { roleMiddleware } from "../../../middlewares/rolMiddleware";
import {
  getMonthlySales,
  getSalesByCategory,
  getOrdersByStatus,
  getClientsPerMonth,
  getTopProducts,
  getSummary,
} from "../../../services/statsServices";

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

  const [monthlySales, salesByCategory, ordersByStatus, clientsPerMonth, topProducts, summary] =
    await Promise.all([
      getMonthlySales(),
      getSalesByCategory(),
      getOrdersByStatus(),
      getClientsPerMonth(),
      getTopProducts(),
      getSummary(),
    ]);

  return new Response(
    JSON.stringify(
      successResponse(
        safeSerialize({
          monthlySales,
          salesByCategory,
          ordersByStatus,
          clientsPerMonth,
          topProducts,
          summary,
        }),
      ),
    ),
    { status: 200 },
  );
};
