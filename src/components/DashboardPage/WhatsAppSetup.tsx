import { useEffect, useState, useCallback } from "react";

type WhatsAppStatus =
  | "disabled"
  | "uninitialized"
  | "qr"
  | "connecting"
  | "connected"
  | "error"
  | "disconnected";

const statusConfig: Record<string, { label: string; color: string }> = {
  disabled: { label: "Deshabilitado", color: "text-gray-400" },
  uninitialized: { label: "Inicializando...", color: "text-amber-500" },
  qr: { label: "Esperando escaneo QR", color: "text-amber-500" },
  connecting: { label: "Conectando...", color: "text-amber-500" },
  connected: { label: "Conectado", color: "text-green-500" },
  error: { label: "Error", color: "text-red-500" },
  disconnected: { label: "Desconectado", color: "text-red-400" },
};

export default function WhatsAppSetup() {
  const [status, setStatus] = useState<WhatsAppStatus>("uninitialized");
  const [qr, setQr] = useState("");

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/whatsapp/qr");
      const json = await res.json();
      if (json.success) {
        setStatus(json.data.status);
        setQr(json.data.qr ?? "");
      }
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 10000);
    return () => clearInterval(interval);
  }, [fetchStatus]);

  const cfg = statusConfig[status] ?? { label: status, color: "text-gray-500" };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center">
            <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke-width={1.8} stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-black text-black uppercase tracking-tight">
              WhatsApp
            </h2>
            <p className="text-sm text-gray-500 font-semibold">
              Conexión con WhatsApp para notificaciones automáticas
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-8 p-4 bg-gray-50 rounded-xl">
          <span className={`w-3 h-3 rounded-full ${status === "connected" ? "bg-green-500" : status === "error" ? "bg-red-500" : "bg-amber-400"} ${status === "connected" ? "animate-pulse" : ""}`} />
          <span className={`font-bold uppercase text-sm tracking-wider ${cfg.color}`}>
            {cfg.label}
          </span>
          {status === "connected" && (
            <span className="ml-auto text-xs text-gray-400 font-semibold">
              Conectado como: +{import.meta.env?.WHATSAPP_BUSINESS_PHONE ?? ""}
            </span>
          )}
        </div>

        {status === "qr" && qr && (
          <div className="text-center">
            <p className="text-sm text-gray-500 font-semibold mb-4">
              Escanea este código QR con el WhatsApp del restaurante
            </p>
            <p className="text-xs text-gray-400 mb-4">
              Abre WhatsApp → Ajustes → Dispositivos vinculados → Vincular dispositivo
            </p>
            <div className="inline-block bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
              <img
                src={qr}
                alt="WhatsApp QR Code"
                className="w-48 h-48 sm:w-64 sm:h-64"
              />
            </div>
            <p className="mt-4 text-xs text-gray-400">
              El código se actualiza automáticamente. Espera unos segundos si no escanea.
            </p>
          </div>
        )}

        {status === "connected" && (
          <div className="text-center py-8">
            <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
            <h3 className="text-lg font-black text-green-600 uppercase tracking-tight">
              WhatsApp Conectado
            </h3>
            <p className="text-sm text-gray-500 font-semibold mt-2">
              Las notificaciones de pedidos se enviarán automáticamente a los clientes.
            </p>
          </div>
        )}

        {status === "disabled" && (
          <div className="text-center py-8">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke-width={1.8} stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
            </div>
            <h3 className="text-lg font-black text-gray-400 uppercase tracking-tight">
              WhatsApp Deshabilitado
            </h3>
            <p className="text-sm text-gray-400 font-semibold mt-2">
              Activa WHATSAPP_ENABLED=true en el archivo .env para usar esta función.
            </p>
          </div>
        )}

        {status === "error" && (
          <div className="text-center py-8">
            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-red-400" fill="none" viewBox="0 0 24 24" stroke-width={1.8} stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
            </div>
            <h3 className="text-lg font-black text-red-400 uppercase tracking-tight">
              Error de Conexión
            </h3>
            <p className="text-sm text-gray-500 font-semibold mt-2">
              No se pudo iniciar el cliente de WhatsApp. Revisa los logs del servidor.
            </p>
            <button
              onClick={() => { setStatus("uninitialized"); fetchStatus(); }}
              className="mt-4 px-6 py-2 bg-brand-red text-white font-bold uppercase text-sm rounded-xl hover:bg-red-700 transition-colors cursor-pointer"
            >
              Reintentar
            </button>
          </div>
        )}

        {status === "connecting" && !qr && (
          <div className="text-center py-8">
            <div className="w-12 h-12 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm text-amber-500 font-semibold">
              Iniciando cliente de WhatsApp...
            </p>
          </div>
        )}
      </div>

      <div className="mt-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-sm font-black text-black uppercase tracking-tight mb-4">
          ¿Cómo funciona?
        </h3>
        <ul className="space-y-3 text-sm text-gray-600 font-medium">
          <li className="flex items-start gap-3">
            <span className="w-5 h-5 rounded-full bg-brand-red/10 text-brand-red font-black text-xs flex items-center justify-center shrink-0 mt-0.5">1</span>
            <span>Escanea el código QR con el teléfono del restaurante (como cuando vinculas WhatsApp Web).</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-5 h-5 rounded-full bg-brand-red/10 text-brand-red font-black text-xs flex items-center justify-center shrink-0 mt-0.5">2</span>
            <span>Una vez conectado, cada nuevo pedido enviará automáticamente una confirmación por WhatsApp al cliente.</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-5 h-5 rounded-full bg-brand-red/10 text-brand-red font-black text-xs flex items-center justify-center shrink-0 mt-0.5">3</span>
            <span>Cuando el pedido cambie a "Listo", "En Camino" o "Entregado", el cliente recibirá una notificación automática.</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-5 h-5 rounded-full bg-brand-red/10 text-brand-red font-black text-xs flex items-center justify-center shrink-0 mt-0.5">4</span>
            <span>Si se pierde la conexión, el sistema se reconecta automáticamente. Solo necesitas escanear el QR una vez.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
