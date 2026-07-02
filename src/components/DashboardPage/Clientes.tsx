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

export default function Clientes() {
  const [search, setSearch] = useState("");
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [confirmClient, setConfirmClient] = useState<Client | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("/api/clients", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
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
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/clients/${client.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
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
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <p className="text-sm text-gray-500 font-semibold">
          Total de clientes:{" "}
          <span className="text-black font-black">{clients.length}</span>
        </p>
        <div className="relative w-full sm:w-72">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text" placeholder="Buscar cliente..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-gray-200/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200/60 bg-gray-50">
                <th className="text-left px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">#</th>
                <th className="text-left px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Nombre</th>
                <th className="text-left px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest hidden md:table-cell">Email</th>
                <th className="text-left px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest hidden sm:table-cell">Teléfono</th>
                <th className="text-center px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Estado</th>
                <th className="text-center px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Acción</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="inline-flex items-center gap-2 text-sm font-semibold text-gray-400">
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Cargando clientes...
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-sm font-semibold text-gray-400">
                    No se encontraron clientes
                  </td>
                </tr>
              ) : (
                filtered.map((client, index) => (
                  <motion.tr
                    key={client.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.04 }}
                    className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="px-6 py-4 text-sm font-bold text-gray-400">
                      {String(index + 1).padStart(2, "0")}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-black">{client.nombreCompleto}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 font-semibold hidden md:table-cell">
                      {client.correo}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 font-semibold hidden sm:table-cell">
                      {client.telefono}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => setConfirmClient(client)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-full border-2 transition-all cursor-pointer ${
                          client.estaActivo
                            ? "text-green-700 bg-green-100 border-green-200 hover:bg-green-200"
                            : "text-red-700 bg-red-100 border-red-200 hover:bg-red-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            client.estaActivo ? "bg-green-600" : "bg-red-600"
                          }`}
                        />
                        {client.estaActivo ? "Activo" : "Inactivo"}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => setSelectedClient(client)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-[10px] font-black uppercase tracking-wider text-brand-red bg-brand-red/5 hover:bg-brand-red/10 rounded-xl transition-all"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        Ver detalles
                      </button>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de detalles */}
      <AnimatePresence>
        {selectedClient && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => setSelectedClient(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-200/60 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-brand-red/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-orange/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

              <div className="relative px-8 pt-8 pb-6">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-red to-brand-dark-red flex items-center justify-center text-white font-black text-xl shadow-lg">
                      {selectedClient.nombre.charAt(0).toUpperCase()}
                      {selectedClient.apellidoPaterno.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-black">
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
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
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

                  <div className="grid grid-cols-2 gap-4">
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
                </div>
              </div>

              <div className="relative px-8 pb-8">
                <button
                  onClick={() => setSelectedClient(null)}
                  className="w-full py-3 bg-gradient-to-r from-brand-red to-brand-dark-red text-white text-xs font-black uppercase tracking-wider rounded-xl hover:shadow-lg hover:shadow-brand-red/20 transition-all"
                >
                  Cerrar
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
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => !updating && setConfirmClient(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-gray-200/60 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-brand-red/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-orange/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

              <div className="relative px-8 pt-8 pb-6 text-center">
                <div className={`mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${
                  confirmClient.estaActivo
                    ? "bg-red-100"
                    : "bg-green-100"
                }`}>
                  {confirmClient.estaActivo ? (
                    <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                    </svg>
                  ) : (
                    <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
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
