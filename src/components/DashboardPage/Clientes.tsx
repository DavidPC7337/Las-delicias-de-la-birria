import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Client = {
  id: number;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string | null;
  nombreCompleto: string;
  correo: string;
  telefono: string;
  estaActivo: boolean;
  createDate: string;
};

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

export default function Clientes() {
  const [search, setSearch] = useState("");
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [confirmClient, setConfirmClient] = useState<Client | null>(null);
  const [updating, setUpdating] = useState(false);
  const [addressLoading, setAddressLoading] = useState(false);
  const [mainAddress, setMainAddress] = useState<ClientAddress | null>(null);

  useEffect(() => {
    if (!selectedClient) {
      setMainAddress(null);
      return;
    }

    let cancelled = false;
    setAddressLoading(true);
    setMainAddress(null);

    const fetchAddress = async () => {
      try {
        const res = await fetch(`/api/clients/${selectedClient.id}/address`, {
          credentials: "include",
        });
        const json = await res.json();
        if (!cancelled && json.success && Array.isArray(json.data)) {
          const principal =
            json.data.find((d: ClientAddress) => d.esPrincipal) ?? json.data[0] ?? null;
          setMainAddress(principal);
        }
      } catch {
        console.error("Error al obtener la dirección del cliente");
      } finally {
        if (!cancelled) setAddressLoading(false);
      }
    };

    fetchAddress();
    return () => {
      cancelled = true;
    };
  }, [selectedClient]);

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const res = await fetch("/api/clients", { credentials: "include" });
        const json = await res.json();
        if (json.success) {
          setClients(json.data);
        }
      } catch {
        console.error("Error al obtener clientes");
      } finally {
        setLoading(false);
      }
    };
    fetchClients();
  }, []);

  const handleToggleStatus = async (client: Client) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/clients/${client.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ estaActivo: !client.estaActivo }),
      });
      const json = await res.json();
      if (json.success) {
        setClients((prev) =>
          prev.map((c) => (c.id === client.id ? { ...c, estaActivo: !c.estaActivo } : c)),
        );
      }
    } catch {
      console.error("Error al actualizar estado");
    } finally {
      setUpdating(false);
      setConfirmClient(null);
    }
  };

  const filtered = clients.filter((c) =>
    c.nombreCompleto.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 overflow-hidden"
    >
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <p className="text-sm text-gray-500 font-semibold">
          Total de clientes:{" "}
          <span className="text-black font-black">{clients.length}</span>
        </p>
        <div className="relative w-full sm:w-72">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text" placeholder="Buscar cliente..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all"
          />
        </div>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-gray-400">
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Cargando clientes...
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-sm font-semibold text-gray-400">
            No se encontraron clientes
          </div>
        ) : (
          filtered.map((client) => (
            <button
              key={client.id}
              onClick={() => setSelectedClient(client)}
              className="relative w-full flex items-center gap-3 p-4 bg-white rounded-2xl shadow-sm border border-gray-200/60 text-left hover:shadow-md hover:border-brand-red/20 transition-all active:scale-[0.99]"
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-red to-brand-dark-red flex items-center justify-center text-white font-black text-sm shadow-lg shadow-brand-red/20 shrink-0">
                {client.nombre.charAt(0).toUpperCase()}
                {client.apellidoPaterno.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black text-black truncate">{client.nombreCompleto}</p>
                <p className="text-[11px] text-gray-500 font-semibold truncate">{client.telefono}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className={`w-2 h-2 rounded-full shrink-0 ${client.estaActivo ? "bg-green-500" : "bg-red-500"}`} />
              </div>
              <svg className="w-5 h-5 text-gray-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          ))
        )}
      </div>

      {/* Modal de detalles */}
      <AnimatePresence>
        {selectedClient && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => setSelectedClient(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              transition={{ type: "spring", duration: 0.5 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full sm:max-w-lg max-h-[85vh] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-gray-200/60 overflow-hidden flex flex-col"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-brand-red/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-orange/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

              <div className="relative px-5 sm:px-8 pt-6 sm:pt-8 pb-6 overflow-y-auto flex-1">
                <div className="flex items-start justify-between gap-3 mb-6">
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-red to-brand-dark-red flex items-center justify-center text-white font-black text-xl shadow-lg">
                      {selectedClient.nombre.charAt(0).toUpperCase()}
                      {selectedClient.apellidoPaterno.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-black truncate">
                        {selectedClient.nombreCompleto}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1.5 mt-1 px-3 py-0.5 text-[9px] font-black uppercase tracking-wider rounded-full ${
                          selectedClient.estaActivo
                            ? "text-green-700 bg-green-100"
                            : "text-red-700 bg-red-100"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            selectedClient.estaActivo ? "bg-green-600" : "bg-red-600"
                          }`}
                        />
                        {selectedClient.estaActivo ? "Activo" : "Inactivo"}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedClient(null)}
                    className="w-8 h-8 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-all"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 rounded-2xl">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Nombre</p>
                      <p className="text-sm font-bold text-black">{selectedClient.nombre}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-2xl">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Apellido Paterno</p>
                      <p className="text-sm font-bold text-black">{selectedClient.apellidoPaterno}</p>
                    </div>
                  </div>

                  {selectedClient.apellidoMaterno && (
                    <div className="p-4 bg-gray-50 rounded-2xl">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Apellido Materno</p>
                      <p className="text-sm font-bold text-black">{selectedClient.apellidoMaterno}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 rounded-2xl">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Correo Electrónico</p>
                      <p className="text-sm font-bold text-black break-all">{selectedClient.correo}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-2xl">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Teléfono</p>
                      <p className="text-sm font-bold text-black">{selectedClient.telefono}</p>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-2xl">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Fecha de Registro</p>
                    <p className="text-sm font-bold text-black">
                      {new Date(selectedClient.createDate).toLocaleDateString("es-MX", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-2xl">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Dirección Principal</p>
                      {mainAddress && (
                        <span className="text-[10px] bg-brand-red text-white px-2 py-0.5 rounded-full font-bold">
                          Principal
                        </span>
                      )}
                    </div>
                    {addressLoading ? (
                      <div className="flex items-center gap-2 py-1">
                        <svg className="animate-spin w-4 h-4 text-brand-red" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        <p className="text-sm text-gray-400 font-semibold">Cargando dirección...</p>
                      </div>
                    ) : mainAddress ? (
                      <div className="space-y-1">
                        {mainAddress.aliasDireccion && (
                          <p className="text-xs font-black uppercase text-brand-red">{mainAddress.aliasDireccion}</p>
                        )}
                        <p className="text-sm font-bold text-black break-words">
                          {mainAddress.calle} {mainAddress.numeroExterior}
                          {mainAddress.numeroInterior && ` Int. ${mainAddress.numeroInterior}`}
                        </p>
                        <p className="text-sm font-semibold text-gray-500 break-words">
                          {mainAddress.colonia}, C.P. {mainAddress.codigoPostal}
                        </p>
                        {mainAddress.referencias && (
                          <p className="text-xs text-gray-500 break-words">{mainAddress.referencias}</p>
                        )}
                        {mainAddress.urlMaps && (
                          <a
                            href={mainAddress.urlMaps}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-bold text-brand-red hover:underline"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke-width={1.8} stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" d="M12 21s-6-5.686-6-10a6 6 0 1112 0c0 4.314-6 10-6 10zm0-8a2 2 0 100-4 2 2 0 000 4z" />
                            </svg>
                            Ver en Google Maps
                          </a>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400 font-semibold">Sin dirección registrada</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="relative px-5 sm:px-8 pb-6 sm:pb-8 flex gap-3">
                <button
                  onClick={() => setSelectedClient(null)}
                  className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-black uppercase tracking-wider rounded-xl transition-all"
                >
                  Cerrar
                </button>
                <button
                  onClick={() => { setSelectedClient(null); setConfirmClient(selectedClient); }}
                  className={`flex-1 py-3 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all ${
                    selectedClient.estaActivo
                      ? "bg-gray-800 hover:bg-gray-900"
                      : "bg-green-600 hover:bg-green-700"
                  }`}
                >
                  {selectedClient.estaActivo ? "Desactivar" : "Activar"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal de confirmación de cambio de estado */}
      <AnimatePresence>
        {confirmClient && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => !updating && setConfirmClient(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              transition={{ type: "spring", duration: 0.5 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-gray-200/60 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-brand-red/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-orange/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

              <div className="relative px-5 sm:px-8 pt-6 sm:pt-8 pb-6 text-center">
                <div className={`mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${
                  confirmClient.estaActivo
                    ? "bg-red-100"
                    : "bg-green-100"
                }`}>
                  {confirmClient.estaActivo ? (
                    <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                    </svg>
                  ) : (
                    <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                </div>

                <h3 className="text-lg font-black text-black mb-2">
                  {confirmClient.estaActivo
                    ? "Desactivar cliente"
                    : "Activar cliente"}
                </h3>

                <p className="text-sm text-gray-500 font-semibold mb-6">
                  {confirmClient.estaActivo
                    ? `¿Estás seguro de que quieres desactivar a "${confirmClient.nombreCompleto}"?`
                    : `¿Estás seguro de que quieres activar a "${confirmClient.nombreCompleto}"?`}
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={() => setConfirmClient(null)}
                    disabled={updating}
                    className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-black uppercase tracking-wider rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={() => handleToggleStatus(confirmClient)}
                    disabled={updating}
                    className={`flex-1 py-3 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
                      confirmClient.estaActivo
                        ? "bg-gradient-to-r from-brand-red to-brand-dark-red hover:shadow-lg hover:shadow-brand-red/20"
                        : "bg-gradient-to-r from-green-600 to-green-700 hover:shadow-lg hover:shadow-green-600/20"
                    }`}
                  >
                    {updating ? (
                      <>
                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Procesando...
                      </>
                    ) : (
                      confirmClient.estaActivo ? "Desactivar" : "Activar"
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
