import type { OrderDTO } from "../dtos/order.dto";
import { logger } from "./loggerService";

export type WhatsAppStatus = "disabled" | "connected";

class WhatsAppService {
  private status: WhatsAppStatus = "disabled";
  private businessPhone: string;

  constructor() {
    this.businessPhone = import.meta.env.WHATSAPP_BUSINESS_PHONE || "";
    const enabled = import.meta.env.WHATSAPP_ENABLED === "true";
    if (enabled && this.businessPhone) {
      this.status = "connected";
      logger.info("WhatsApp service ready (wa.me mode)", { phone: this.businessPhone });
    } else {
      logger.info("WhatsApp service disabled");
    }
  }

  getStatus(): WhatsAppStatus {
    return this.status;
  }

  getBusinessPhone(): string {
    return this.businessPhone;
  }

  generateOrderLink(order: OrderDTO): string | null {
    if (!this.businessPhone) return null;
    let phone = this.businessPhone.replace(/[^0-9]/g, "");
    if (!phone.startsWith("52") && phone.length === 10) {
      phone = `52${phone}`;
    }
    const msg = encodeURIComponent(
      `📋 *PEDIDO — LAS DELICIAS DE LA BIRRIA*\n\n` +
      `Pedido #${order.id}\n` +
      `Cliente: ${order.nombreCliente}\n` +
      `Teléfono: ${order.telefonoCliente || "No proporcionado"}\n` +
      `💰 Total: $${parseFloat(order.total).toFixed(2)}`
    );
    return `https://wa.me/${phone}?text=${msg}`;
  }

  generateStatusLink(order: OrderDTO, status: string): string | null {
    if (!order.telefonoCliente) return null;
    let phone = order.telefonoCliente.replace(/[^0-9]/g, "");
    if (!phone.startsWith("52") && phone.length === 10) {
      phone = `52${phone}`;
    }

    const statusConfig: Record<string, { emoji: string; text: string }> = {
      "En Preparacion": { emoji: "🔥", text: "está EN PREPARACIÓN" },
      Lista: { emoji: "✅", text: "está LISTO" },
      Enviada: { emoji: "🚗", text: "va EN CAMINO" },
      Entregada: { emoji: "📦", text: "ha sido ENTREGADO" },
    };

    const cfg = statusConfig[status];
    if (!cfg) return null;

    const sinTotal = ["En Preparacion", "Entregada"].includes(status);
    const totalLine = sinTotal
      ? ""
      : `💰 Total: $${parseFloat(order.total).toFixed(2)}\n\n`;

    let paymentLine = "";
    if (status === "Enviada") {
      if (order.metodoPago === "efectivo") {
        paymentLine = `💵 Por favor, prepare el importe de pago.\n\n`;
      } else if (order.metodoPago === "tarjeta") {
        paymentLine = `💳 Por favor, prepare su tarjeta(s) de preferencia para el pago, por favor.\n\n`;
      }
    }

    const msg = encodeURIComponent(
      `🔥 *LAS DELICIAS DE LA BIRRIA*\n\n` +
      `¡Hola *${order.nombreCliente}*!\n\n` +
      `${cfg.emoji} Tu pedido *#${order.id}* ${cfg.emoji} ${cfg.text}\n\n` +
      totalLine +
      paymentLine +
      `📞 Contáctanos si necesitas ayuda.\n` +
      `🙌 ¡Gracias por tu preferencia!`
    );
    return `https://wa.me/${phone}?text=${msg}`;
  }

  async sendOrderConfirmation(_order: OrderDTO): Promise<void> {
    logger.debug("WhatsApp confirmation skipped (wa.me mode)");
  }

  async sendOrderStatusUpdate(_order: OrderDTO, _newStatus: string): Promise<void> {
    logger.debug("WhatsApp status update skipped (wa.me mode)");
  }
}

let instance: WhatsAppService | null = null;

export const getWhatsAppService = (): WhatsAppService => {
  if (!instance) {
    instance = new WhatsAppService();
  }
  return instance;
};
