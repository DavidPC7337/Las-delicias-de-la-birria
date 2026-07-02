import type { APIRoute } from "astro";
import { errorResponse, successResponse } from "../../../lib/safeResponse";
import { createOrder } from "../../../services/orderServices";
import { insertClient } from "../../../repositories/clientRespository";
import { insertAddress } from "../../../repositories/addressRepository";
import { safeSerialize } from "../../../lib/serialize";
import bcrypt from "bcrypt";

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json();
  const { items, tipoEntrega = "A Domicilio", nombre, telefono, direccion } = body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return new Response(JSON.stringify(errorResponse("CART_EMPTY")), {
      status: 400,
    });
  }

  const guestNombre = nombre?.trim() || "Invitado";
  const guestTelefono = telefono?.trim() || "0000000000";
  const guestEmail = `invitado_${Date.now()}_${Math.random().toString(36).substring(2, 6)}@temp.com`;
  const tempPassword = await bcrypt.hash(Math.random().toString(36), 10);

  const guestClient = await insertClient({
    nombre: guestNombre,
    apellidoPaterno: "G",
    telefono: guestTelefono,
    correo: guestEmail,
    passwordHash: tempPassword,
    estaActivo: true,
    createUserId: 1,
    updateUserId: 1,
  });

  let idDireccion = null;
  if (direccion?.calle && direccion?.numeroExterior) {
    const addr = await insertAddress({
      idCliente: guestClient.idCliente,
      aliasDireccion: "Entrega",
      calle: direccion.calle,
      numeroExterior: direccion.numeroExterior,
      numeroInterior: direccion.numeroInterior,
      colonia: direccion.colonia || "",
      codigoPostal: direccion.codigoPostal || "",
      esPrincipal: true,
      createUserId: 1,
      updateUserId: 1,
    });
    idDireccion = addr.idDireccion;
  }

  const detalles = items.map((item: any) => {
    const unitPrice = item.price;
    const toppings = (item.selectedToppings || []).map((t: any) => ({
      idTopping: t.idTopping,
      cantidad: 1,
      precioUnitario: t.precioExtra,
    }));
    return {
      idProducto: item.isCombo ? null : item.id,
      idCombo: item.isCombo ? item.id : null,
      cantidad: item.quantity,
      precioUnitario: unitPrice,
      toppings,
    };
  });

  const order = await createOrder(
    {
      idSucursal: 1,
      idCliente: guestClient.idCliente,
      idDireccion,
      tipoEntrega,
      numeroComensales: 1,
      detalles,
    },
    1,
  );

  return new Response(
    JSON.stringify(
      successResponse(
        safeSerialize({ order }),
      ),
    ),
    { status: 201 },
  );
};
