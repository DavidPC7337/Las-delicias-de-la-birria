import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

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
  correoElectronico: string;
  estaActivo: boolean;
  createDate?: string;
  direcciones: ClientAddress[];
};

export default function Perfil() {
  const [client, setClient] = useState<ClientProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch("http://localhost:4321/api/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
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
      className="space-y-8"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-8"
        >
          <div className="flex items-center gap-5 mb-8">
            <div className="w-16 h-16 rounded-full bg-brand-red/10 flex items-center justify-center">
              <span className="text-2xl font-black text-brand-red uppercase">
                {client.nombre.charAt(0)}
              </span>
            </div>

            <div>
              <h3 className="text-xl font-black text-black uppercase tracking-tight">
                {client.nombre} {client.apellidoPaterno}
              </h3>

              <p className="text-sm font-semibold text-gray-500">
                {client.correoElectronico}
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                Teléfono
              </span>

              <span className="text-sm font-black text-black">
                {client.telefono}
              </span>
            </div>

            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                Estado
              </span>

              <span
                className={`text-xs font-black uppercase ${
                  client.estaActivo ? "text-green-600" : "text-red-600"
                }`}
              >
                {client.estaActivo ? "Activo" : "Inactivo"}
              </span>
            </div>

            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                Dirección Principal
              </span>

              <span className="text-sm font-black text-black text-right max-w-55">
                {direccionPrincipal
                  ? `${direccionPrincipal.calle} ${direccionPrincipal.numeroExterior},
                    ${direccionPrincipal.colonia},
                    C.P. ${direccionPrincipal.codigoPostal}`
                  : "Sin dirección registrada"}
              </span>
            </div>

            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                Direcciones
              </span>

              <span className="text-sm font-black text-black">
                {client.direcciones.length}
              </span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-8"
        >
          <h3 className="text-sm font-black text-black uppercase tracking-wider mb-6">
            Mis Direcciones
          </h3>

          <div className="space-y-4">
            {client.direcciones.length === 0 ? (
              <div className="text-sm text-gray-500 font-semibold">
                No tienes direcciones registradas.
              </div>
            ) : (
              client.direcciones.map((direccion) => (
                <div
                  key={direccion.idDireccion}
                  className="border rounded-xl p-4"
                >
                  <div className="flex justify-between mb-2">
                    <span className="font-black uppercase text-sm">
                      {direccion.aliasDireccion ?? "Dirección"}
                    </span>

                    {direccion.esPrincipal && (
                      <span className="text-xs bg-brand-red text-white px-2 py-1 rounded-full">
                        Principal
                      </span>
                    )}
                  </div>

                  <p className="text-sm">
                    {direccion.calle} {direccion.numeroExterior}
                    {direccion.numeroInterior &&
                      ` Int. ${direccion.numeroInterior}`}
                  </p>

                  <p className="text-sm">{direccion.colonia}</p>

                  <p className="text-sm">C.P. {direccion.codigoPostal}</p>

                  {direccion.referencias && (
                    <p className="text-xs text-gray-500 mt-2">
                      {direccion.referencias}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>

          {client.direcciones.length > 0 && (
            <p className="mt-4 text-xs text-gray-400 font-semibold text-center">
              Gestiona tus direcciones desde la sección{" "}
              <span className="text-brand-red font-black">Mis Direcciones</span>
            </p>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
