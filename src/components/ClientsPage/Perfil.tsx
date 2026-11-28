import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import ChangePasswordModal from "../ChangePasswordModal";
import ProfileEditor, { type EditableProfile } from "./ProfileEditor";
import UltimoPedido from "./UltimoPedido";

type ClientAddress = {
  idDireccion: number;
  aliasDireccion: string | null;
  calle: string;
  numeroExterior: string;
  numeroInterior: string | null;
  colonia: string;
  codigoPostal: string;
  referencias: string | null;
  urlMaps: string | null;
  esPrincipal: boolean;
};

type ClientProfile = {
  id: number;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string | null;
  telefono: string;
  correo: string;
  estaActivo: boolean;
  nombreVisible: string | null;
  fotoUrl: string | null;
  preferencias: string | null;
  createDate?: string;
  direcciones: ClientAddress[];
};

export default function Perfil({
  onNavigate,
}: {
  onNavigate?: (section: string) => void;
}) {
  const [client, setClient] = useState<ClientProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
        });

        const result = await response.json();

        if (!result.success) {
          setLoading(false);
          return;
        }

        setClient(result.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const direccionPrincipal = useMemo(() => {
    return client?.direcciones?.find((d) => d.esPrincipal);
  }, [client]);

  const handleProfileSaved = (profile: EditableProfile) => {
    setClient((prev) => (prev ? { ...prev, ...profile } : prev));
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-20 font-bold"
      >
        Cargando perfil...
      </motion.div>
    );
  }

  if (!client) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-20 font-bold text-red-500"
      >
        No se pudo cargar la información del cliente.
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative overflow-hidden"
    >
      <div className="absolute -top-10 -left-10 w-72 h-72 bg-brand-red/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -right-10 w-96 h-96 bg-brand-red/3 rounded-full blur-3xl pointer-events-none" />

      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200/60 overflow-hidden"
        >
          <div className="relative h-28 bg-linear-to-r from-brand-red via-brand-red/80 to-transparent">
            <div className="absolute -bottom-12 left-8">
              <div className="w-24 h-24 rounded-2xl bg-white shadow-lg border border-gray-100 flex items-center justify-center overflow-hidden">
                {client.fotoUrl ? (
                  <img
                    src={client.fotoUrl}
                    alt="Tu foto de perfil"
                    className="w-full h-full object-cover"
                    width={96}
                    height={96}
                  />
                ) : (
                  <span className="text-4xl font-black text-brand-red uppercase">
                    {(client.nombreVisible || client.nombre).charAt(0)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="pt-16 pb-6 px-4 sm:px-8">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-xl sm:text-2xl font-black text-black uppercase tracking-tight truncate">
                  {client.nombreVisible || `${client.nombre} ${client.apellidoPaterno}`}
                </h2>
                <p className="text-sm font-semibold text-gray-500 mt-1 truncate">
                  {client.correo}
                </p>
              </div>
              <span
                className={`shrink-0 px-3 py-1 text-xs font-black uppercase rounded-lg ${
                  client.estaActivo
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}
              >
                {client.estaActivo ? "Activo" : "Inactivo"}
              </span>
            </div>
          </div>
        </motion.div>

        <UltimoPedido />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.05 }}
              className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-5 sm:p-8"
            >
              <div className="flex items-center gap-3 mb-6 sm:mb-8">
                <div className="w-10 h-10 rounded-xl bg-brand-red/10 flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-brand-red"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width={1.8}
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-black text-black uppercase tracking-wider">
                    Información personal
                  </h3>
                  <p className="text-xs text-gray-500 font-semibold tracking-wide">
                    Datos de tu perfil de cliente
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Nombre completo
                  </span>
                  <span className="text-sm font-bold text-black">
                    {client.nombre} {client.apellidoPaterno}
                    {client.apellidoMaterno && ` ${client.apellidoMaterno}`}
                  </span>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Preferencias
                  </span>
                  <span className="text-sm font-bold text-black break-words">
                    {client.preferencias || "Sin preferencias"}
                  </span>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Teléfono
                  </span>
                  <span className="text-sm font-bold text-black">
                    {client.telefono}
                  </span>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Direcciones registradas
                  </span>
                  <span className="text-sm font-bold text-black">
                    {client.direcciones.length}
                  </span>
                </div>
              </div>
            </motion.div>

            <ProfileEditor
              nombre={client.nombre}
              initial={{
                nombreVisible: client.nombreVisible,
                telefono: client.telefono,
                preferencias: client.preferencias,
                fotoUrl: client.fotoUrl,
              }}
              onSaved={handleProfileSaved}
              onNavigate={onNavigate}
            />

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-5 sm:p-8"
            >
              <div className="flex items-center gap-3 mb-6 sm:mb-8">
                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-amber-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width={1.8}
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-black text-black uppercase tracking-wider">
                    Accesos Rápidos
                  </h3>
                  <p className="text-xs text-gray-500 font-semibold tracking-wide">
                    Acciones disponibles para tu cuenta
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <ChangePasswordModal accountId={client.id} accountType="client" />
                <button
                  onClick={async () => {
                    try {
                      const res = await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
                      if (!res.ok) throw new Error("Logout failed");
                    } catch (err) {
                      console.error("Logout error:", err);
                    } finally {
                      localStorage.removeItem("user");
                      localStorage.removeItem("las-delicias-cart");
                      window.dispatchEvent(new CustomEvent("cart-updated", { detail: [] }));
                      window.location.replace("/");
                    }
                  }}
                  className="flex items-center gap-4 w-full px-5 py-4 text-sm font-bold uppercase tracking-wider text-gray-500 hover:text-brand-red hover:bg-red-50 rounded-xl transition-all duration-200 border border-transparent hover:border-red-100"
                >
                  <svg
                    className="w-5 h-5 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width={1.8}
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"
                    />
                  </svg>
                  <span className="flex-1 text-left">Cerrar Sesión</span>
                  <svg
                    className="w-4 h-4 text-gray-300"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width={1.5}
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M8.25 4.5l7.5 7.5-7.5 7.5"
                    />
                  </svg>
                </button>
              </div>
            </motion.div>
          </div>

          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-5 sm:p-8"
            >
              <div className="flex items-center gap-3 mb-6 sm:mb-8">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-blue-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width={1.8}
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-black text-black uppercase tracking-wider">
                    Dirección Principal
                  </h3>
                  <p className="text-xs text-gray-500 font-semibold tracking-wide">
                    Tu dirección de entrega por defecto
                  </p>
                </div>
              </div>

              {direccionPrincipal ? (
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase text-brand-red">
                      {direccionPrincipal.aliasDireccion ?? "Dirección"}
                    </span>
                    <span className="text-[10px] bg-brand-red text-white px-2 py-0.5 rounded-full font-bold">
                      Principal
                    </span>
                  </div>
                  <p className="text-sm font-bold text-black break-words">
                    {direccionPrincipal.calle}{" "}
                    {direccionPrincipal.numeroExterior}
                    {direccionPrincipal.numeroInterior &&
                      ` Int. ${direccionPrincipal.numeroInterior}`}
                  </p>
                  <p className="text-sm font-semibold text-gray-500 break-words">
                    {direccionPrincipal.colonia}, C.P.{" "}
                    {direccionPrincipal.codigoPostal}
                  </p>
                  {direccionPrincipal.referencias && (
                    <p className="text-xs text-gray-500 mt-1 break-words">
                      {direccionPrincipal.referencias}
                    </p>
                  )}
                  {direccionPrincipal.urlMaps && (
                    <a
                      href={direccionPrincipal.urlMaps}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-brand-red hover:underline mt-1"
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke-width={1.8}
                        stroke="currentColor"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                        />
                      </svg>
                      Ver en Google Maps
                    </a>
                  )}
                </div>
              ) : (
                <div className="p-6 bg-gray-50 rounded-xl border border-dashed border-gray-200 text-center">
                  <svg
                    className="w-8 h-8 text-gray-300 mx-auto mb-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width={1.5}
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                    />
                  </svg>
                  <p className="text-sm font-semibold text-gray-500">
                    Sin dirección principal registrada
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate?.(
                        client.direcciones.length > 0
                          ? "direcciones"
                          : "agregar-direccion",
                      )
                    }
                    className="mt-4 px-5 py-2.5 text-xs font-bold text-white uppercase tracking-wider bg-brand-red rounded-xl hover:bg-red-700 transition-all shadow-md shadow-brand-red/20"
                  >
                    {client.direcciones.length > 0
                      ? "Elegir dirección principal"
                      : "Agregar dirección"}
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
