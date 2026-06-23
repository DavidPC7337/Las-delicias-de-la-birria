import type { APIRoute } from "astro";
import { getClients } from "../../../services/clientsServices";

export const prerenderer = false;

export const GET: APIRoute = async () => {
  const allClients = await getClients();

  const newClients = allClients.map((u) => ({
    ...u,
    rowId: Number(u.rowId),
  }));

  return new Response(
    JSON.stringify({
      success: true,
      data: newClients,
    }),
    {
      status: 200,
    },
  );
};
