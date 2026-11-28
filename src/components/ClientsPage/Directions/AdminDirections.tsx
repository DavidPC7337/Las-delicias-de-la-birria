import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import type { AddressDTO } from "../../../dtos/address.dto";
import AddDirections from "./AddDirections";

export default function AdminDirections() {
  const [direcciones, setDirecciones] = useState<AddressDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [clientId, setClientId] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // Abrir el formulario automáticamente si llegan con ?nueva=1 (p. ej. tras registrarse)
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("nueva") === "1") {
      setShowAdd(true);
      url.searchParams.delete("nueva");
      window.history.replaceState(null, "", url.pathname + url.search);
    }
  }, []);

  // Cerrar el formulario con Escape
  useEffect(() => {
    if (!showAdd) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowAdd(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showAdd]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/auth/me", {
          credentials: "include",
        });
        const result = await res.json();
        if (result.success) {
          setClientId(result.data.id);
          setDirecciones(result.data.direcciones ?? []);
        }
      } catch {
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [reloadKey]);

  const handleSetPrincipal = async (addressId: number) => {
    if (!clientId) return;

    try {
      const res = await fetch(
        `/api/clients/${clientId}/address/main`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ addressId }),
        },
      );

      const result = await res.json();
      if (!result.success) return;

      setDirecciones((prev) =>
        prev.map((direccion) => ({
          ...direccion,
          esPrincipal: direccion.idDireccion === addressId,
        })),
      );
    } catch (error) {
      console.error(error);
    }
  };

  const executeDelete = async () => {
    if (deleteConfirmId === null || !clientId) return;

    setDeleting(true);
    setDeleteError(false);

    try {
      const res = await fetch(
        `/api/clients/${clientId}/address/${deleteConfirmId}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      const result = await res.json();
      if (!result.success) {
        setDeleteError(true);
        return;
      }

      setDirecciones((prev) =>
        prev.filter((d) => d.idDireccion !== deleteConfirmId),
      );
      setDeleteConfirmId(null);
    } catch (error) {
      console.error(error);
      setDeleteError(true);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-20 font-bold"
      >
        Cargando direcciones...
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative overflow-hidden"
    >
      <div className="absolute -top-10 -right-10 w-72 h-72 bg-brand-red/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-96 h-96 bg-brand-red/3 rounded-full blur-3xl pointer-events-none" />

      <div className="absolute top-40 left-0 hidden lg:block pointer-events-none">
        <svg
          className="w-48 h-48 text-brand-red/3"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
        </svg>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-8 relative max-w-4xl mx-auto"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-transparent via-brand-red/40 to-transparent rounded-t-2xl" />

        <div className="flex items-center gap-3 mb-8">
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
                d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15a2.25 2.25 0 012.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z"
              />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-black text-black uppercase tracking-wider">
              Administrar Direcciones
            </h3>
            <p className="text-xs text-gray-500 font-semibold tracking-wide">
              {direcciones.length === 0
                ? "Aún no tienes direcciones registradas"
                : `Tienes ${direcciones.length} dirección${direcciones.length !== 1 ? "es" : ""} registrada${direcciones.length !== 1 ? "s" : ""}`}
            </p>
          </div>
        </div>

        {direcciones.length === 0 ? (
          <div className="text-center py-16">
            <svg
              className="w-16 h-16 mx-auto text-gray-200 mb-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width={1}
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
              No hay direcciones registradas.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {direcciones.map((d, i) => (
              <motion.div
                key={d.idDireccion}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="border border-gray-200 rounded-xl p-5 hover:shadow-lg hover:border-gray-300 transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-black uppercase text-sm truncate">
                        {d.aliasDireccion ?? "Dirección"}
                      </span>
                      {d.esPrincipal && (
                        <span className="text-[10px] bg-brand-red text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider shrink-0">
                          Principal
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 font-semibold">
                      {d.calle} {d.numeroExterior}
                      {d.numeroInterior && ` Int. ${d.numeroInterior}`}
                    </p>
                    <p className="text-sm text-gray-500">
                      {d.colonia}, C.P. {d.codigoPostal}
                    </p>
                    {d.referencias && (
                      <p className="text-xs text-gray-500 mt-1">
                        {d.referencias}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      title="Establecer como principal"
                      onClick={() => handleSetPrincipal(d.idDireccion)}
                      className="p-2 rounded-lg text-gray-500 hover:text-brand-red hover:bg-brand-red/5 transition-all"
                      aria-label="Establecer como principal"
                    >
                      <svg
                        className="w-4 h-4"
                        fill={d.esPrincipal ? "currentColor" : "none"}
                        viewBox="0 0 24 24"
                        stroke-width={1.8}
                        stroke="currentColor"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
                        />
                      </svg>
                    </button>
                    <button
                      title="Eliminar dirección"
                      onClick={() => setDeleteConfirmId(d.idDireccion)}
                      className="p-2 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition-all"
                      aria-label="Eliminar dirección"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke-width={1.8}
                        stroke="currentColor"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Botón flotante: agregar dirección (queda sobre el botón de WhatsApp) */}
      <button
        type="button"
        onClick={() => setShowAdd(true)}
        aria-label="Agregar dirección"
        className="fixed bottom-24 right-5 z-20 flex items-center gap-2 rounded-full bg-brand-red text-white pl-4 pr-5 py-3.5 shadow-xl shadow-brand-red/30 hover:bg-red-700 hover:scale-105 active:scale-95 transition-all cursor-pointer"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        <span className="text-xs font-black uppercase tracking-wider">Agregar</span>
      </button>

      {/* Formulario de nueva dirección */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/40 backdrop-blur-sm overflow-y-auto"
          >
            <div className="w-full max-w-2xl my-auto">
              <AddDirections
                onClose={() => setShowAdd(false)}
                onSaved={() => {
                  setShowAdd(false);
                  setReloadKey((k) => k + 1);
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal de confirmación de eliminación */}
      <AnimatePresence>
        {deleteConfirmId !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => !deleting && setDeleteConfirmId(null)}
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
                <div className="mx-auto w-16 h-16 rounded-2xl bg-red-100 flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                  </svg>
                </div>

                <h3 className="text-lg font-black text-black mb-2">
                  Eliminar dirección
                </h3>

                <p className="text-sm text-gray-500 font-semibold mb-2">
                  ¿Estás seguro de que quieres eliminar esta dirección?
                </p>
                <p className="text-xs text-gray-500 font-semibold mb-6">
                  Esta acción no se puede deshacer.
                </p>

                {deleteError && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl">
                    <p className="text-xs font-bold text-red-700">
                      Error al eliminar la dirección. Intenta de nuevo.
                    </p>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setDeleteConfirmId(null);
                      setDeleteError(false);
                    }}
                    disabled={deleting}
                    className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-black uppercase tracking-wider rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={executeDelete}
                    disabled={deleting}
                    className="flex-1 py-3 bg-gradient-to-r from-brand-red to-brand-dark-red text-white text-xs font-black uppercase tracking-wider rounded-xl hover:shadow-lg hover:shadow-brand-red/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {deleting ? (
                      <>
                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Eliminando...
                      </>
                    ) : (
                      "Eliminar"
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
