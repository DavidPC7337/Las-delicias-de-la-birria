import { motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import type { AddressDTO } from "../../../dtos/address.dto";
import AddressForm from "./AddressForm";
import ConfirmDialog from "../../ConfirmDialog";

const MAX_DIRECCIONES = 10;

type Mode = { kind: "list" } | { kind: "add" } | { kind: "edit"; address: AddressDTO };

const actionClass =
  "flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all disabled:opacity-50";

export default function MisDirecciones({ startAdding = false }: { startAdding?: boolean }) {
  const [direcciones, setDirecciones] = useState<AddressDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>(startAdding ? { kind: "add" } : { kind: "list" });
  const [busyId, setBusyId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AddressDTO | null>(null);

  const fetchDirecciones = useCallback(async () => {
    try {
      const res = await fetch("/api/clients/me/addresses", { credentials: "include" });
      const json = await res.json();
      if (json.success) {
        setDirecciones(json.data);
        setError(null);
      } else {
        setError("No se pudieron cargar tus direcciones.");
      }
    } catch {
      setError("No se pudieron cargar tus direcciones. Revisa tu conexión.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDirecciones();
  }, [fetchDirecciones]);

  // Si el límite ya se alcanzó, no se abre el formulario de alta.
  useEffect(() => {
    if (!loading && mode.kind === "add" && direcciones.length >= MAX_DIRECCIONES) setMode({ kind: "list" });
  }, [loading, mode.kind, direcciones.length]);

  const handleSetDefault = async (id: number) => {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/clients/me/addresses/${id}/default`, { method: "POST", credentials: "include" });
      if (!res.ok) setError("No se pudo cambiar la dirección predeterminada.");
      await fetchDirecciones();
    } catch {
      setError("No se pudo cambiar la dirección predeterminada.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.idDireccion);
    setError(null);
    try {
      const res = await fetch(`/api/clients/me/addresses/${deleteTarget.idDireccion}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) setError("No se pudo eliminar la dirección.");
      // Se recarga porque el servidor pudo haber asignado una nueva predeterminada.
      await fetchDirecciones();
    } catch {
      setError("No se pudo eliminar la dirección.");
    } finally {
      setBusyId(null);
      setDeleteTarget(null);
    }
  };

  const handleSaved = async () => {
    setMode({ kind: "list" });
    await fetchDirecciones();
  };

  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="w-10 h-10 border-2 border-brand-red border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm font-bold text-gray-500">Cargando direcciones...</p>
      </div>
    );
  }

  if (mode.kind !== "list") {
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto">
        <AddressForm
          key={mode.kind === "edit" ? mode.address.idDireccion : "new"}
          initial={mode.kind === "edit" ? mode.address : undefined}
          isFirst={direcciones.length === 0}
          onSaved={handleSaved}
          onCancel={() => setMode({ kind: "list" })}
        />
      </motion.div>
    );
  }

  const limitReached = direcciones.length >= MAX_DIRECCIONES;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5 max-w-3xl mx-auto">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <p className="text-sm text-gray-500 font-semibold">
          Direcciones guardadas:{" "}
          <span className="text-black font-black">{direcciones.length}/{MAX_DIRECCIONES}</span>
        </p>
        <button
          onClick={() => setMode({ kind: "add" })}
          disabled={limitReached}
          className="w-full sm:w-auto px-5 py-3 text-xs font-black uppercase tracking-wider text-white bg-brand-red rounded-xl hover:bg-red-700 transition-all shadow-md shadow-brand-red/20 disabled:bg-red-300 disabled:cursor-not-allowed"
        >
          + Agregar dirección
        </button>
      </div>

      {limitReached && (
        <p className="text-xs font-semibold text-gray-500">
          Llegaste al máximo de {MAX_DIRECCIONES} direcciones. Elimina una para agregar otra.
        </p>
      )}

      {error && (
        <p role="alert" className="px-4 py-3 text-sm font-semibold text-brand-red bg-brand-red/5 border border-brand-red/20 rounded-xl">
          {error}
        </p>
      )}

      {direcciones.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-8 md:p-12 text-center">
          <svg className="w-16 h-16 text-gray-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke-width={1} stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
          </svg>
          <p className="text-sm font-bold text-gray-500">Aún no tienes direcciones</p>
          <p className="text-xs text-gray-500 font-semibold mt-1">Agrega una para recibir tus pedidos a domicilio</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {direcciones.map((d, i) => (
            <motion.article
              key={d.idDireccion}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`bg-white rounded-2xl shadow-xl border p-5 ${d.esPrincipal ? "border-brand-red/40" : "border-gray-200/60"}`}
            >
              <div className="flex items-center gap-2 mb-2 min-w-0">
                <h4 className="font-black uppercase text-sm text-black truncate">{d.aliasDireccion || "Dirección"}</h4>
                {d.esPrincipal && (
                  <span className="text-[10px] bg-brand-red text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider shrink-0">
                    Predeterminada
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-700 font-semibold break-words">
                {d.calle} #{d.numeroExterior}
                {d.numeroInterior && ` Int. ${d.numeroInterior}`}
              </p>
              <p className="text-sm text-gray-500 break-words">
                {d.colonia}, C.P. {d.codigoPostal}
              </p>
              {d.referencias && <p className="text-xs text-gray-500 mt-1 break-words">{d.referencias}</p>}

              <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
                {!d.esPrincipal && (
                  <button
                    onClick={() => handleSetDefault(d.idDireccion)}
                    disabled={busyId !== null}
                    className={`${actionClass} text-brand-red bg-brand-red/5 hover:bg-brand-red/10`}
                  >
                    {busyId === d.idDireccion ? "Guardando..." : "Hacer predeterminada"}
                  </button>
                )}
                <button
                  onClick={() => setMode({ kind: "edit", address: d })}
                  disabled={busyId !== null}
                  className={`${actionClass} text-gray-600 bg-gray-100 hover:bg-gray-200`}
                >
                  Editar
                </button>
                <button
                  onClick={() => setDeleteTarget(d)}
                  disabled={busyId !== null}
                  className={`${actionClass} text-red-600 bg-red-50 hover:bg-red-100`}
                >
                  Eliminar
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Eliminar dirección"
        message={
          deleteTarget?.esPrincipal && direcciones.length > 1
            ? "Es tu dirección predeterminada; la siguiente de la lista pasará a serlo. Tus pedidos anteriores no cambian."
            : "Tus pedidos anteriores conservan la dirección con la que se hicieron."
        }
        confirmLabel="Sí, eliminar"
        cancelLabel="Cancelar"
        loading={busyId !== null}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </motion.div>
  );
}
