  import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SucursalSelector from "./SucursalSelector";

type Grupo = {
  idGrupo: number;
  nombre: string;
  descripcion: string | null;
  tipoCategoria: string;
  maxSeleccionados: number;
  toppings?: Topping[];
};

type Topping = {
  idTopping: number;
  idGrupo: number;
  nombre: string;
  descripcion: string | null;
  precioExtra: string;
  vigenciaHasta: string | null;
};

export default function ToppingGroups() {
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingGrupo, setEditingGrupo] = useState<Grupo | null>(null);
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [tipoCategoria, setTipoCategoria] = useState<"comida" | "bebida">("comida");
  const [maxSeleccionados, setMaxSeleccionados] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorModalMessage, setErrorModalMessage] = useState("");
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [successModalMessage, setSuccessModalMessage] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<{ id: number; type: "grupo" | "topping" } | null>(null);

  const [showToppingForm, setShowToppingForm] = useState(false);
  const [editingTopping, setEditingTopping] = useState<Topping | null>(null);
  const [toppingNombre, setToppingNombre] = useState("");
  const [toppingDescripcion, setToppingDescripcion] = useState("");
  const [toppingPrecio, setToppingPrecio] = useState("0");
  const [toppingVigencia, setToppingVigencia] = useState("");
  const [toppingSucursalIds, setToppingSucursalIds] = useState<number[]>([]);

  const fetchGrupos = async () => {
    try {
      const res = await fetch("/api/topping-groups", { credentials: "include" });
      const json = await res.json();
      if (json.success) setGrupos(json.data);
    } catch {
      console.error("Error al cargar grupos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchGrupos(); }, []);

  const resetForm = () => {
    setNombre("");
    setDescripcion("");
    setTipoCategoria("comida");
    setMaxSeleccionados(0);
    setEditingGrupo(null);
    setShowForm(false);
    setErrorModalOpen(false);
    setErrorModalMessage("");
  };

  const resetToppingForm = () => {
    setToppingNombre("");
    setToppingDescripcion("");
    setToppingPrecio("0");
    setToppingVigencia("");
    setToppingSucursalIds([]);
    setEditingTopping(null);
    setShowToppingForm(false);
    setErrorModalOpen(false);
    setErrorModalMessage("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    setSubmitting(true);
    try {
      const url = editingGrupo ? `/api/topping-groups/${editingGrupo.idGrupo}` : "/api/topping-groups";
      const method = editingGrupo ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ nombre: nombre.trim(), descripcion: descripcion.trim() || null, tipoCategoria, maxSeleccionados }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        const detail = json.details?.[0]?.message ? `: ${json.details[0].message}` : "";
        setErrorModalMessage((json.error || "Error al guardar") + detail);
        setErrorModalOpen(true);
        return;
      }
      resetForm();
      setSuccessModalMessage(editingGrupo ? "Grupo actualizado correctamente" : "Grupo creado correctamente");
      setSuccessModalOpen(true);
      setLoading(true);
      fetchGrupos();
    } catch {
      setErrorModalMessage("Error de conexión");
      setErrorModalOpen(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteGrupo = async (id: number) => {
    try {
      const res = await fetch(`/api/topping-groups/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json();
      if (json.success) {
        setLoading(true);
        fetchGrupos();
      }
    } catch {
      console.error("Error al eliminar");
    }
  };

  const handleToppingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (expandedId === null) return;

    setSubmitting(true);
    try {
      const url = editingTopping ? `/api/toppings/${editingTopping.idTopping}` : "/api/toppings";
      const method = editingTopping ? "PATCH" : "POST";
      const body: Record<string, unknown> = {
        idGrupo: expandedId,
        nombre: toppingNombre.trim(),
        descripcion: toppingDescripcion.trim() || null,
        precioExtra: toppingPrecio,
        vigenciaHasta: toppingVigencia || null,
      };
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        if (json.error === "VALIDATION_ERROR" && Array.isArray(json.details)) {
          setErrorModalMessage(json.details[0]?.message || "Error de validación");
        } else {
          setErrorModalMessage(json.error || "Error al guardar topping");
        }
        setErrorModalOpen(true);
        return;
      }

      const savedTopping = json.data;
      const toppingId = savedTopping?.idTopping || editingTopping?.idTopping;
      if (toppingId) {
        await fetch("/api/admin/disponibilidad", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ tipo: "topping", id: toppingId, idSucursales: toppingSucursalIds }),
        });
      }

      resetToppingForm();
      setLoading(true);
      fetchGrupos();
    } catch {
      setErrorModalMessage("Error de conexión");
      setErrorModalOpen(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTopping = async (id: number) => {
    try {
      const res = await fetch(`/api/toppings/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json();
      if (json.success) {
        setLoading(true);
        fetchGrupos();
      }
    } catch {
      console.error("Error al eliminar topping");
    }
  };

  if (loading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-center py-24">
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-gray-400">
          <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Cargando grupos...
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 md:p-6 bg-gradient-to-br from-white to-brand-red/[0.02] rounded-3xl border border-gray-200/60 shadow-sm overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-brand-red/[0.03] rounded-full blur-3xl -translate-y-1/3 translate-x-1/4 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-orange/[0.03] rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />
        <div className="relative flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-red to-red-600 flex items-center justify-center shadow-lg shadow-brand-red/20 shrink-0">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke-width={1.5} stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 6h.008v.008H6V6z" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-black text-black uppercase tracking-tight">Grupos de Toppings</h2>
            <p className="text-xs text-gray-500 font-semibold tracking-wide">Administra los grupos y sus toppings</p>
          </div>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="relative inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-brand-red to-red-600 text-white text-xs font-black uppercase tracking-wider rounded-xl hover:from-red-700 hover:to-red-800 transition-all shadow-lg shadow-brand-red/25 active:scale-[0.97]"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Nuevo Grupo
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="relative bg-white rounded-3xl shadow-xl border border-gray-200/60 overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-brand-red/[0.04] to-brand-orange/[0.02] rounded-full blur-3xl -translate-y-1/3 translate-x-1/3 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-56 h-56 bg-gradient-to-tr from-brand-orange/[0.04] to-brand-red/[0.02] rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />
              <form onSubmit={handleSubmit} className="relative p-6 md:p-8">
                <div className="flex items-center gap-4 pb-4 mb-6 border-b border-gray-100">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-red/20 to-brand-orange/10 flex items-center justify-center shrink-0 ring-2 ring-brand-red/10">
                    <svg className="w-5 h-5 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-black text-black uppercase tracking-tight">{editingGrupo ? "Editar Grupo" : "Nuevo Grupo"}</p>
                    <p className="text-[10px] text-gray-500 font-semibold">{editingGrupo ? "Modifica los datos del grupo" : "Crea un nuevo grupo de toppings"}</p>
                  </div>
                  {editingGrupo && (
                    <span className="text-[9px] font-black text-brand-red bg-brand-red/10 px-3 py-1.5 rounded-full uppercase tracking-wider">Editando</span>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 text-[11px] font-black text-black uppercase tracking-wider">
                      <svg className="w-3 h-3 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                      </svg>
                      Nombre
                    </label>
                    <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej: Salsas"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-black placeholder:text-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red focus:shadow-md transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 text-[11px] font-black text-black uppercase tracking-wider">
                      <svg className="w-3 h-3 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
                      </svg>
                      Descripción
                    </label>
                    <input type="text" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Opcional"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-black placeholder:text-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red focus:shadow-md transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 text-[11px] font-black text-black uppercase tracking-wider">
                      <svg className="w-3 h-3 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
                      </svg>
                      Máx. seleccionados
                    </label>
                    <input type="number" value={maxSeleccionados} onChange={(e) => setMaxSeleccionados(parseInt(e.target.value) || 0)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-black shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red focus:shadow-md transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 text-[11px] font-black text-black uppercase tracking-wider">
                      <svg className="w-3 h-3 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
                        <path stroke-linecap="round" stroke-linejoin="round" d="M6 6h.008v.008H6V6z" />
                      </svg>
                      Tipo de categoría
                    </label>
                    <select
                      value={tipoCategoria}
                      onChange={(e) => setTipoCategoria(e.target.value as "comida" | "bebida")}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-black shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red focus:shadow-md transition-all appearance-none"
                    >
                      <option value="comida">Comida</option>
                      <option value="bebida">Bebida</option>
                    </select>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 pt-6 mt-2 border-t border-gray-100">
                  <button type="submit" disabled={submitting}
                    className="relative w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-brand-red to-red-600 text-white text-xs font-black uppercase tracking-wider rounded-xl hover:from-red-700 hover:to-red-800 transition-all disabled:opacity-50 shadow-lg shadow-brand-red/25 active:scale-[0.97] overflow-hidden group">
                    <span className="relative z-10 flex items-center justify-center gap-2">
                      {submitting ? (
                        <>
                          <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                          Guardando...
                        </>
                      ) : editingGrupo ? "Actualizar" : "Crear Grupo"}
                    </span>
                  </button>
                  <button type="button" onClick={resetForm}
                    className="w-full sm:w-auto px-6 py-3 bg-gray-100 text-gray-600 text-xs font-black uppercase tracking-wider rounded-xl hover:bg-gray-200 hover:text-gray-800 transition-all active:scale-[0.97]">
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {grupos.length === 0 ? (
        <div className="relative flex flex-col items-center justify-center py-20 text-center bg-white rounded-3xl shadow-xl border border-gray-200/60 overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-brand-red/5 rounded-full blur-3xl -translate-y-1/3 translate-x-1/3 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-56 h-56 bg-brand-orange/5 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />
          <div className="relative">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-brand-red/10 to-brand-orange/10 flex items-center justify-center mx-auto mb-5">
              <svg className="w-10 h-10 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={1.5} stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 6h.008v.008H6V6z" />
              </svg>
            </div>
            <p className="text-sm font-black text-black uppercase tracking-tight">No hay grupos de toppings</p>
            <p className="text-xs text-gray-500 font-semibold mt-1.5">Crea tu primer grupo para empezar</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {grupos.map((grupo) => {
            const isOpen = expandedId === grupo.idGrupo;
            const count = grupo.toppings?.length ?? 0;
            return (
              <div key={grupo.idGrupo} className="relative bg-white rounded-3xl shadow-xl border border-gray-200/60 overflow-hidden transition-shadow hover:shadow-2xl">
                <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-brand-red/[0.04] to-brand-orange/[0.02] rounded-full blur-3xl -translate-y-1/4 translate-x-1/4 pointer-events-none" />
                <div className={`absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-brand-red to-brand-orange transition-opacity ${isOpen ? "opacity-100" : "opacity-0"}`} />
                <button
                  onClick={() => setExpandedId(isOpen ? null : grupo.idGrupo)}
                  className="relative w-full flex items-center justify-between p-4 md:p-5 text-left hover:bg-gradient-to-r hover:from-brand-red/[0.01] hover:to-transparent transition-all"
                >
                  <div className="flex items-center gap-3 md:gap-4 min-w-0">
                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-all ${isOpen ? "bg-gradient-to-br from-brand-red to-red-600 shadow-lg shadow-brand-red/20" : "bg-gradient-to-br from-brand-red/10 to-brand-orange/10"}`}>
                      <svg className={`w-5 h-5 transition-colors ${isOpen ? "text-white" : "text-brand-red"}`} fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
                        <path stroke-linecap="round" stroke-linejoin="round" d="M6 6h.008v.008H6V6z" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <h4 className={`text-sm font-black truncate transition-colors ${isOpen ? "text-brand-red" : "text-black"}`}>{grupo.nombre}</h4>
                      {grupo.descripcion && <p className="text-[11px] text-gray-500 font-semibold truncate">{grupo.descripcion}</p>}
                    </div>
                    <div className="hidden md:flex items-center gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
                        </svg>
                        Máx: {grupo.maxSeleccionados}
                      </span>
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full ${count > 0 ? "bg-brand-red/10 text-brand-red" : "bg-gray-100 text-gray-400"}`}>
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
                        </svg>
                        {count} topping{count !== 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <div className="flex md:hidden items-center gap-1.5 mr-2">
                      <span className="text-[9px] font-bold bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                        M:{grupo.maxSeleccionados}
                      </span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${count > 0 ? "bg-brand-red/10 text-brand-red" : "bg-gray-100 text-gray-400"}`}>
                        {count}
                      </span>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); setEditingGrupo(grupo); setNombre(grupo.nombre); setDescripcion(grupo.descripcion ?? ""); setTipoCategoria((grupo.tipoCategoria as "comida" | "bebida") ?? "comida"); setMaxSeleccionados(grupo.maxSeleccionados); setShowForm(true); }}
                      className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-all active:scale-90"
                      title="Editar grupo"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                      </svg>
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setConfirmDelete({ id: grupo.idGrupo, type: "grupo" }); }}
                      className="p-2 rounded-xl hover:bg-red-50 text-gray-400 hover:text-brand-red transition-all active:scale-90"
                      title="Eliminar grupo"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                      </svg>
                    </button>
                    <div className={`w-px h-6 bg-gray-200 mx-1 transition-opacity ${isOpen ? "opacity-100" : "opacity-0"}`} />
                    <svg className={`w-5 h-5 transition-all duration-300 ${isOpen ? "rotate-180 text-brand-red" : "text-gray-400"}`} fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </div>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 md:px-5 pb-5 border-t border-gray-100">
                        <div className="pt-4 space-y-3">
                          {(!grupo.toppings || grupo.toppings.length === 0) ? (
                            <div className="flex flex-col items-center justify-center py-8 text-center">
                              <div className="w-14 h-14 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center mb-3">
                                <svg className="w-7 h-7 text-gray-300" fill="none" viewBox="0 0 24 24" stroke-width={1.5} stroke="currentColor">
                                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                              </div>
                              <p className="text-xs font-black text-gray-400 uppercase tracking-tight">Sin toppings</p>
                              <p className="text-[10px] text-gray-300 font-semibold mt-1">Agrega toppings a este grupo</p>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              {grupo.toppings.map((t) => (
                                <div key={t.idTopping} className="group relative flex items-center justify-between py-2.5 px-3.5 rounded-xl bg-gray-50/80 hover:bg-white border border-transparent hover:border-gray-200 hover:shadow-sm transition-all">
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0 shadow-sm">
                                      <svg className="w-4 h-4 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
                                        <path stroke-linecap="round" stroke-linejoin="round" d="M6 6h.008v.008H6V6z" />
                                      </svg>
                                    </div>
                                    <div className="min-w-0">
                                      <p className="text-sm font-bold text-black truncate">{t.nombre}</p>
                                      <div className="flex items-center gap-2 mt-0.5">
                                        {t.descripcion && <p className="text-[10px] text-gray-500 font-semibold truncate">{t.descripcion}</p>}
                                        {t.vigenciaHasta && (
                                          <span className="md:hidden text-[9px] font-semibold text-gray-400 bg-white px-1.5 py-0.5 rounded border border-gray-200">
                                            Hasta {t.vigenciaHasta}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1.5 md:gap-3 shrink-0">
                                    <span className="inline-flex items-center gap-1 text-xs font-black text-brand-red bg-brand-red/[0.06] px-2.5 py-1 rounded-lg">
                                      <span className="text-[9px] font-bold text-brand-red/60">+</span>${t.precioExtra}
                                    </span>
                                    {t.vigenciaHasta && (
                                      <span className="hidden md:inline-flex items-center gap-1 text-[9px] font-semibold text-gray-400 bg-white px-2 py-1 rounded-full border border-gray-200">
                                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                                          <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        {t.vigenciaHasta}
                                      </span>
                                    )}
                                    <div className="flex opacity-0 group-hover:opacity-100 transition-all duration-200">
                                      <button onClick={() => { setEditingTopping(t); setToppingNombre(t.nombre); setToppingDescripcion(t.descripcion ?? ""); setToppingPrecio(t.precioExtra); setToppingVigencia(t.vigenciaHasta ?? ""); setShowToppingForm(true); }}
                                        className="p-1.5 rounded-lg hover:bg-gray-200/70 text-gray-400 hover:text-gray-700 transition-all active:scale-90"
                                        title="Editar topping">
                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                                          <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                                        </svg>
                                      </button>
                                      <button onClick={() => setConfirmDelete({ id: t.idTopping, type: "topping" })}
                                        className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-brand-red transition-all active:scale-90"
                                        title="Eliminar topping">
                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                                          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                          <button
                            onClick={() => { resetToppingForm(); setShowToppingForm(true); }}
                            className="relative w-full py-3 rounded-xl border-2 border-dashed border-gray-200 text-xs font-bold text-gray-400 hover:text-brand-red hover:border-brand-red/40 hover:bg-brand-red/[0.03] transition-all overflow-hidden group"
                          >
                            <span className="relative z-10 flex items-center justify-center gap-2">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                              </svg>
                              Agregar Topping
                            </span>
                          </button>

                          <AnimatePresence>
                            {showToppingForm && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden"
                              >
                                <div className="relative bg-gradient-to-br from-white via-white to-brand-red/[0.02] rounded-2xl border border-gray-200 shadow-md">
                                  <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-brand-red/[0.04] to-brand-orange/[0.02] rounded-full blur-3xl -translate-y-1/4 translate-x-1/4 pointer-events-none" />
                                  <div className="absolute bottom-0 left-0 w-36 h-36 bg-gradient-to-tr from-brand-orange/[0.04] to-brand-red/[0.02] rounded-full blur-3xl translate-y-1/4 -translate-x-1/4 pointer-events-none" />
                                  <form onSubmit={handleToppingSubmit} className="relative p-5 md:p-6 space-y-4">
                                    <div className="flex items-center gap-3 pb-3 mb-2 border-b border-gray-100">
                                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-red/20 to-brand-orange/10 flex items-center justify-center shrink-0 ring-2 ring-brand-red/10">
                                        <svg className="w-4 h-4 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                                          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                                        </svg>
                                      </div>
                                      <p className="text-xs font-black text-black uppercase tracking-tight">
                                        {editingTopping ? "Editar Topping" : "Nuevo Topping"}
                                      </p>
                                      {editingTopping && (
                                        <span className="ml-auto text-[8px] font-black text-brand-red bg-brand-red/10 px-2 py-1 rounded-full uppercase tracking-wider">Editando</span>
                                      )}
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
                                      <div className="space-y-1.5">
                                        <label className="flex items-center gap-1.5 text-[10px] font-black text-black uppercase tracking-wider">
                                          <svg className="w-3 h-3 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                                          </svg>
                                          Nombre
                                        </label>
                                        <input type="text" value={toppingNombre} onChange={(e) => setToppingNombre(e.target.value)} placeholder="Ej: Jalapeño"
                                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-black placeholder:text-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red focus:shadow-md transition-all" />
                                      </div>
                                      <div className="space-y-1.5">
                                        <label className="flex items-center gap-1.5 text-[10px] font-black text-black uppercase tracking-wider">
                                          <svg className="w-3 h-3 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
                                          </svg>
                                          Descripción
                                        </label>
                                        <input type="text" value={toppingDescripcion} onChange={(e) => setToppingDescripcion(e.target.value)} placeholder="Opcional"
                                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-black placeholder:text-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red focus:shadow-md transition-all" />
                                      </div>
                                      <div className="space-y-1.5">
                                        <label className="flex items-center gap-1.5 text-[10px] font-black text-black uppercase tracking-wider">
                                          <svg className="w-3 h-3 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                          </svg>
                                          Costo adicional ($)
                                        </label>
                                        <div className="relative">
                                          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-400">$</span>
                                          <input type="number" step="0.01" value={toppingPrecio} onChange={(e) => setToppingPrecio(e.target.value)} placeholder="0.00"
                                            className="w-full pl-7 pr-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-black placeholder:text-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red focus:shadow-md transition-all" />
                                        </div>
                                      </div>
                                      <div className="space-y-1.5">
                                        <label className="flex items-center gap-1.5 text-[10px] font-black text-black uppercase tracking-wider">
                                          <svg className="w-3 h-3 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                                          </svg>
                                          Vigencia hasta
                                        </label>
                                        <div className="flex gap-2">
                                          <input type="date" value={toppingVigencia} onChange={(e) => setToppingVigencia(e.target.value)}
                                            className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-black shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red focus:shadow-md transition-all" />
                                          {editingTopping && toppingVigencia && (
                                            <button
                                              type="button"
                                              onClick={() => setToppingVigencia("")}
                                              className="shrink-0 px-2.5 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-400 hover:text-brand-red hover:border-brand-red/40 hover:bg-brand-red/5 transition-all"
                                              title="Quitar vigencia (permanente)"
                                            >
                                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                                                <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" />
                                              </svg>
                                            </button>
                                          )}
                                        </div>
                                        {!toppingVigencia && (
                                          <p className="text-[9px] text-gray-400 font-semibold flex items-center gap-1">
                                            <svg className="w-2.5 h-2.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                                              <path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                                            </svg>
                                            Vigente para siempre
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                    <div className="pt-2">
                                      <SucursalSelector
                                        tipo="topping"
                                        itemId={editingTopping?.idTopping ?? null}
                                        onChange={setToppingSucursalIds}
                                      />
                                    </div>

                                    <div className="flex flex-col sm:flex-row gap-2 pt-2 mt-2 border-t border-gray-100">
                                      <button type="submit" disabled={submitting}
                                        className="relative w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-brand-red to-red-600 text-white text-[10px] font-black uppercase tracking-wider rounded-xl hover:from-red-700 hover:to-red-800 transition-all disabled:opacity-50 shadow-lg shadow-brand-red/25 active:scale-[0.97] overflow-hidden">
                                        <span className="relative z-10 flex items-center justify-center gap-1.5">
                                          {submitting ? (
                                            <>
                                              <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                              </svg>
                                              Guardando...
                                            </>
                                          ) : editingTopping ? "Actualizar" : "Agregar"}
                                        </span>
                                      </button>
                                      <button type="button" onClick={resetToppingForm}
                                        className="w-full sm:w-auto px-5 py-2.5 bg-gray-100 text-gray-600 text-[10px] font-black uppercase tracking-wider rounded-xl hover:bg-gray-200 hover:text-gray-800 transition-all active:scale-[0.97]">
                                        Cancelar
                                      </button>
                                    </div>
                                  </form>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {errorModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => { setErrorModalOpen(false); setErrorModalMessage(""); }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 30 }}
              transition={{ type: "spring", duration: 0.5 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-gray-200/60 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-48 h-48 bg-brand-red/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-40 h-40 bg-brand-orange/5 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />

              <div className="relative p-8">
                <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-5">
                  <svg className="w-7 h-7 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                  </svg>
                </div>

                <h3 className="text-lg font-black text-black text-center uppercase tracking-tight mb-3">Error</h3>

                <div className="bg-red-50/50 rounded-2xl p-4 border border-red-100/50">
                  <p className="text-sm font-semibold text-red-700 text-center whitespace-pre-line leading-relaxed">
                    {errorModalMessage}
                  </p>
                </div>

                <button
                  onClick={() => { setErrorModalOpen(false); setErrorModalMessage(""); }}
                  className="mt-6 w-full py-3 bg-brand-red text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-red-700 transition-colors shadow-lg shadow-brand-red/20"
                >
                  Entendido
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {successModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => { setSuccessModalOpen(false); setSuccessModalMessage(""); }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 30 }}
              transition={{ type: "spring", duration: 0.5 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-gray-200/60 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-48 h-48 bg-green-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-40 h-40 bg-green-500/5 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />

              <div className="relative p-8">
                <div className="w-14 h-14 rounded-2xl bg-green-50 flex items-center justify-center mx-auto mb-5">
                  <svg className="w-7 h-7 text-green-600" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>

                <h3 className="text-lg font-black text-black text-center uppercase tracking-tight mb-3">¡Hecho!</h3>

                <div className="bg-green-50/50 rounded-2xl p-4 border border-green-100/50">
                  <p className="text-sm font-semibold text-green-700 text-center whitespace-pre-line leading-relaxed">
                    {successModalMessage}
                  </p>
                </div>

                <button
                  onClick={() => { setSuccessModalOpen(false); setSuccessModalMessage(""); }}
                  className="mt-6 w-full py-3 bg-green-600 text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-green-700 transition-colors shadow-lg shadow-green-600/20"
                >
                  Entendido
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => setConfirmDelete(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 30 }}
              transition={{ type: "spring", duration: 0.5 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-gray-200/60 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-48 h-48 bg-brand-red/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-40 h-40 bg-brand-orange/5 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />

              <div className="relative p-8">
                <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-5">
                  <svg className="w-7 h-7 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                  </svg>
                </div>

                <h3 className="text-lg font-black text-black text-center uppercase tracking-tight mb-2">Confirmar</h3>
                <p className="text-sm font-semibold text-gray-600 text-center mb-6">
                  {confirmDelete.type === "grupo"
                    ? "¿Eliminar este grupo y todos sus toppings?"
                    : "¿Eliminar este topping?"}
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={() => setConfirmDelete(null)}
                    className="flex-1 py-3 bg-gray-100 text-gray-600 text-xs font-black uppercase tracking-wider rounded-xl hover:bg-gray-200 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={() => {
                      const { id, type } = confirmDelete;
                      setConfirmDelete(null);
                      if (type === "grupo") handleDeleteGrupo(id);
                      else handleDeleteTopping(id);
                    }}
                    className="flex-1 py-3 bg-brand-red text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-red-700 transition-colors shadow-lg shadow-brand-red/20"
                  >
                    Eliminar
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
