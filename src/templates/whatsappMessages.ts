import type { OrderDTO } from "../dtos/order.dto";

const formatDate = (dateStr: string): string => {
  const d = new Date(dateStr);
  return d.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatItems = (order: OrderDTO): string => {
  return order.detalles
    .map((det) => {
      const base = `▸ *${det.cantidad}x ${det.nombreProducto ?? det.nombreCombo}* — $${parseFloat(det.subtotal).toFixed(2)}`;
      const toppings = det.toppings
        .map((t) => `   └ ${t.nombreTopping} — $${parseFloat(t.subtotal).toFixed(2)}`)
        .join("\n");
      return toppings ? `${base}\n${toppings}` : base;
    })
    .join("\n");
};

const formatAddress = (order: OrderDTO): string => {
  if (order.tipoEntrega === "Domicilio" && order.direccionCalle) {
    const intNum = order.direccionNumeroInterior ? ` Int. ${order.direccionNumeroInterior}` : "";
    return `📍 *Dirección:* ${order.direccionCalle} #${order.direccionNumeroExterior}${intNum}, ${order.direccionColonia}${order.direccionCodigoPostal ? `, CP ${order.direccionCodigoPostal}` : ""}`;
  }
  return "";
};

const statusEmoji: Record<string, string> = {
  Recibida: "📥",
  "En Preparacion": "🔥",
  Lista: "✅",
  "En Camino": "🚗",
  Entregada: "📦",
  Cancelada: "❌",
};

const statusText: Record<string, string> = {
  Recibida: "ha sido recibido y pronto comenzaremos a prepararlo.",
  "En Preparacion": "ya está EN PREPARACIÓN! 🔥 Nuestro equipo está trabajando en ello.",
  Lista: "está LISTA! 🙌 Puedes pasar a recogerla o espera nuestro aviso para la entrega.",
  "En Camino": "va EN CAMINO! 🚗 Está por llegar a tu domicilio.",
  Entregada: "ha sido ENTREGADA! 📦 ¡Gracias por tu preferencia!",
  Cancelada: "ha sido CANCELADA. Si tienes alguna duda, contáctanos.",
};

const statusTitle: Record<string, string> = {
  Recibida: "PEDIDO RECIBIDO",
  "En Preparacion": "EN PREPARACIÓN",
  Lista: "LISTA",
  "En Camino": "EN CAMINO",
  Entregada: "ENTREGADA",
  Cancelada: "CANCELADA",
};

const HEADER = "🔥 *LAS DELICIAS DE LA BIRRIA*\n━━━━━━━━━━━━━━━━━━━━━━━━\n\n";

export const formatConfirmationMessage = (order: OrderDTO): string => {
  const addressText = formatAddress(order);
  const itemsText = formatItems(order);
  const fecha = formatDate(order.createDate);
  const discountText =
    parseFloat(order.descuento) > 0
      ? `🏷️ *Descuento: -$${parseFloat(order.descuento).toFixed(2)}*\n`
      : "";

  return (
    `${HEADER}` +
    `🎉 *¡Gracias por tu orden!* 🎉\n\n` +
    `📋 *Pedido #${order.id}*\n` +
    `👤 *Cliente:* ${order.nombreCliente}\n` +
    `🕐 ${fecha}\n` +
    `📍 *${order.tipoEntrega === "Domicilio" ? "A Domicilio 🏠" : "Para Llevar 🥡"}*\n\n` +
    (addressText ? `${addressText}\n\n` : "") +
    `🛒 *Productos:*\n${itemsText}\n\n` +
    `┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n` +
    `💰 *SUBTOTAL: $${parseFloat(order.subtotal).toFixed(2)}*\n` +
    discountText +
    `┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n` +
    `💵 *TOTAL: $${parseFloat(order.total).toFixed(2)}*\n` +
    `┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n\n` +
    `📢 Te notificaremos cuando tu pedido esté listo.\n` +
    `✅ ¡Gracias por tu preferencia!`
  );
};

export const formatStatusUpdateMessage = (order: OrderDTO, newStatus: string): string => {
  const emoji = statusEmoji[newStatus] ?? "📢";
  const text = statusText[newStatus] ?? `ha cambiado a: ${newStatus}`;
  const title = statusTitle[newStatus] ?? newStatus;

  const addressText = formatAddress(order);

  const sinTotal = ["En Preparacion", "Entregada"].includes(newStatus);
  const totalLine = sinTotal
    ? ""
    : `💰 *Total: $${parseFloat(order.total).toFixed(2)}*\n\n`;

  let paymentLine = "";
  if (newStatus === "En Camino") {
    if (order.metodoPago === "efectivo") {
      paymentLine = `💵 Por favor, prepare el importe de pago.\n\n`;
    } else if (order.metodoPago === "tarjeta") {
      paymentLine = `💳 Por favor, prepare su tarjeta(s) de preferencia para el pago, por favor.\n\n`;
    }
  }

  return (
    `${HEADER}` +
    `¡Hola *${order.nombreCliente}*!\n\n` +
    `${emoji} *${title}* ${emoji}\n\n` +
    `Tu pedido *#${order.id}* ${text}\n\n` +
    (addressText ? `${addressText}\n\n` : "") +
    totalLine +
    paymentLine +
    `━━━━━━━━━━━━━━━━━━━━━━━━\n` +
    `📞 Contáctanos si necesitas ayuda.\n` +
    `🙌 ¡Gracias por tu preferencia!`
  );
};
