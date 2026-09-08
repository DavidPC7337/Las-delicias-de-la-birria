import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SucursalSelector from "./SucursalSelector";

type MultimediaItem = {
  idPromocionMultimedia: number;
  idPromocion: number;
  nombre: string;
  descripcion: string | null;
  tipoArchivo: string;
  urlRecurso: string;
  altText: string | null;
  esPrincipal: boolean;
};

type DetalleItem = {
  idPromocionDetalle: number;
  idPromocion: number;
  idProducto: number | null;
  idCombo: number | null;
  nombreItem: string;
  cantidad: number;
  tipo: "producto" | "combo";
};

type Promocion = {
  id: number;
  nombre: string;
  descripcion: string | null;
  tipoDescuento: string;
  valorDescuento: string;
  vigenciaInicio: string | null;
  vigenciaFin: string | null;
  multimedia: MultimediaItem[];
  detalles: DetalleItem[];
};

type ProductOption = {
  id: number;
  nombre: string;
  precio: string;
};

type ComboOption = {
  id: number;
  nombre: string;
  precio: string;
};

export default function Promociones() {
  const [view, setView] = useState<"grid" | "form">("grid");
  const [promos, setPromos] = useState<Promocion[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPromo, setEditingPromo] = useState<Promocion | null>(null);

  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [tipoDescuento, setTipoDescuento] = useState("Porcentaje");
  const [valorDescuento, setValorDescuento] = useState("");
  const [vigenciaInicio, setVigenciaInicio] = useState("");
  const [vigenciaFin, setVigenciaFin] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorModalMessage, setErrorModalMessage] = useState("");
  const [successModalOpen, setSuccessModalOpen] = useState(false);

  const [selectedPromo, setSelectedPromo] = useState<Promocion | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [carouselIndex, setCarouselIndex] = useState(0);
  const [imagenFiles, setImagenFiles] = useState<File[]>([]);
  const [existingMultimedia, setExistingMultimedia] = useState<MultimediaItem[]>([]);
  const [dragImgIndex, setDragImgIndex] = useState<number | null>(null);
  const [dragExistingIndex, setDragExistingIndex] = useState<number | null>(null);
  const [sucursalIds, setSucursalIds] = useState<number[]>([]);

  const [allProducts, setAllProducts] = useState<ProductOption[]>([]);
  const [allCombos, setAllCombos] = useState<ComboOption[]>([]);
  const [selectedTipo, setSelectedTipo] = useState<"producto" | "combo">("producto");
  const [selectedDetalles, setSelectedDetalles] = useState<{ idProducto?: number; idCombo?: number; nombreItem: string; cantidad: number; tipo: "producto" | "combo" }[]>([]);
  const [selectedItemId, setSelectedItemId] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchPromos = async () => {
    try {
      const res = await fetch("/api/promociones", { credentials: "include" });
      const json = await res.json();
      if (json.success) setPromos(json.data);
    } catch {
      console.error("Error al obtener promociones");
    } finally {
      setLoading(false);
    }
  };

  const fetchItems = async () => {
    try {
      const [prodRes, combRes] = await Promise.all([
        fetch("/api/products", { credentials: "include" }),
        fetch("/api/combos", { credentials: "include" }),
      ]);
      const prodJson = await prodRes.json();
      const combJson = await combRes.json();
      if (prodJson.success) setAllProducts(prodJson.data);
      if (combJson.success) setAllCombos(combJson.data);
    } catch {
      console.error("Error al obtener productos/combos");
    }
  };

  useEffect(() => {
    fetchPromos();
  }, []);

  useEffect(() => {
    if (!selectedPromo) return;
    setCarouselIndex(0);
    const mm = selectedPromo.multimedia;
    if (mm.length <= 1) return;
    const timer = setInterval(() => setCarouselIndex((prev) => (prev + 1) % mm.length), 3500);
    return () => clearInterval(timer);
  }, [selectedPromo]);

  useEffect(() => {
    if (view === "form") fetchItems();
  }, [view]);

  const showError = (msg: string) => {
    setErrorModalMessage(msg);
    setErrorModalOpen(true);
  };

  const resetForm = () => {
    setNombre("");
    setDescripcion("");
    setTipoDescuento("Porcentaje");
    setValorDescuento("");
    setVigenciaInicio("");
    setVigenciaFin("");
    setEditingPromo(null);
    setImagenFiles([]);
    setExistingMultimedia([]);
    setSelectedDetalles([]);
    setSelectedItemId("");
    setSelectedTipo("producto");
    setSuccessMsg("");
    setErrorModalOpen(false);
    setErrorModalMessage("");
    setSuccessModalOpen(false);
    setDragImgIndex(null);
    setDragExistingIndex(null);
    setSucursalIds([]);
  };

  const openEdit = async (promo: Promocion) => {
    setEditingPromo(promo);
    setNombre(promo.nombre);
    setDescripcion(promo.descripcion ?? "");
    setTipoDescuento(promo.tipoDescuento);
    setValorDescuento(promo.valorDescuento);
    setVigenciaInicio(promo.vigenciaInicio ? promo.vigenciaInicio.split("T")[0] : "");
    setVigenciaFin(promo.vigenciaFin ? promo.vigenciaFin.split("T")[0] : "");
    setExistingMultimedia(promo.multimedia);
    setSelectedDetalles(promo.detalles.map((d) => ({
      idProducto: d.idProducto ?? undefined,
      idCombo: d.idCombo ?? undefined,
      nombreItem: d.nombreItem,
      cantidad: d.cantidad,
      tipo: d.tipo,
    })));
    setSelectedPromo(null);
    setView("form");
    if (!allProducts.length || !allCombos.length) fetchItems();
  };

  const handleDelete = async () => {
    if (!selectedPromo) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/promociones/${selectedPromo.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showError(json.error || "Error al eliminar promoción");
        return;
      }
      setShowDeleteConfirm(false);
      setSelectedPromo(null);
      setLoading(true);
      fetchPromos();
    } catch {
      showError("Error de conexión al servidor");
    } finally {
      setDeleting(false);
    }
  };

  const addDetalle = () => {
    if (!selectedItemId) return;
    const id = parseInt(selectedItemId);
    if (selectedTipo === "producto") {
      if (selectedDetalles.some((d) => d.idProducto === id)) return;
      const nombreItem = allProducts.find((p) => p.id === id)?.nombre ?? "Producto";
      setSelectedDetalles([...selectedDetalles, { idProducto: id, nombreItem, cantidad: 1, tipo: "producto" }]);
    } else {
      if (selectedDetalles.some((d) => d.idCombo === id)) return;
      const nombreItem = allCombos.find((c) => c.id === id)?.nombre ?? "Combo";
      setSelectedDetalles([...selectedDetalles, { idCombo: id, nombreItem, cantidad: 1, tipo: "combo" }]);
    }
    setSelectedItemId("");
  };

  const removeDetalle = (index: number) => {
    setSelectedDetalles(selectedDetalles.filter((_, i) => i !== index));
  };

  const updateDetalleCantidad = (index: number, cantidad: number) => {
    setSelectedDetalles(selectedDetalles.map((d, i) => i === index ? { ...d, cantidad } : d));
  };

  const removeImage = (index: number) => {
    setImagenFiles(imagenFiles.filter((_, i) => i !== index));
  };

  const getDetalleNombre = (det: { nombreItem?: string; tipo: "producto" | "combo" }) => {
    return det.nombreItem || (det.tipo === "producto" ? "Producto" : "Combo");
  };

  const reorderImagenFiles = (from: number, to: number) => {
    if (from === to) return;
    setImagenFiles((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const reorderExistingMultimedia = (from: number, to: number) => {
    if (from === to) return;
    setExistingMultimedia((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setSuccessMsg("");

    if (!nombre.trim()) { showError("El nombre es requerido"); return; }
    if (!descripcion.trim()) { showError("La descripción es requerida"); return; }

    if (vigenciaInicio && vigenciaFin) {
      const inicioDate = new Date(vigenciaInicio + "T00:00:00");
      const finDate = new Date(vigenciaFin + "T23:59:59");
      if (finDate < inicioDate) { showError("La fecha de fin debe ser posterior a la fecha de inicio"); return; }
    } else if (vigenciaInicio && !vigenciaFin) {
      showError("Si estableces la fecha de inicio también debes establecer la fecha de fin");
      return;
    } else if (!vigenciaInicio && vigenciaFin) {
      showError("Si estableces la fecha de fin también debes establecer la fecha de inicio");
      return;
    }

    if (!valorDescuento || isNaN(parseFloat(valorDescuento)) || parseFloat(valorDescuento) <= 0) {
      showError("Ingresa un valor de descuento válido");
      return;
    }

    if (tipoDescuento === "Porcentaje" && (parseFloat(valorDescuento) > 100)) {
      showError("El porcentaje no puede ser mayor a 100");
      return;
    }

    if (selectedDetalles.length === 0) {
      showError("Debe agregar al menos un producto o combo a la promoción");
      return;
    }

    setSubmitting(true);

    try {
      let multimedia: { urlRecurso: string; nombre: string; tipoArchivo: string; esPrincipal: boolean }[] | undefined;

      const uploaded: { urlRecurso: string; nombre: string; tipoArchivo: string; esPrincipal: boolean }[] = [];
      if (imagenFiles.length > 0) {
        for (const file of imagenFiles) {
          const uploadForm = new FormData();
          uploadForm.append("image", file);
          const uploadRes = await fetch("/api/upload", {
            method: "POST",
            credentials: "include",
            body: uploadForm,
          });
          const uploadJson = await uploadRes.json();
          if (!uploadRes.ok || !uploadJson.success) {
            showError("Error al subir imagen");
            return;
          }
          uploaded.push({ urlRecurso: uploadJson.data.url, nombre: file.name, tipoArchivo: "Imagen", esPrincipal: false });
        }
      }

      if (editingPromo) {
        const originalIds = (editingPromo.multimedia ?? []).map((m) => m.idPromocionMultimedia).join(",");
        const currentIds = existingMultimedia.map((m) => m.idPromocionMultimedia).join(",");
        const multimediaChanged = imagenFiles.length > 0 || originalIds !== currentIds;
        if (multimediaChanged) {
          multimedia = [
            ...existingMultimedia.map((m) => ({
              urlRecurso: m.urlRecurso,
              nombre: m.nombre,
              tipoArchivo: m.tipoArchivo,
              altText: m.altText,
              esPrincipal: false,
            })),
            ...uploaded,
          ];
          if (multimedia.length > 0) multimedia[0].esPrincipal = true;
        }
      } else if (uploaded.length > 0) {
        multimedia = uploaded;
        multimedia[0].esPrincipal = true;
      }

      const body: Record<string, unknown> = {
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        tipoDescuento,
        valorDescuento,
        vigenciaInicio: vigenciaInicio ? vigenciaInicio + "T00:00:00" : null,
        vigenciaFin: vigenciaFin ? vigenciaFin + "T23:59:59" : null,
        multimedia,
        detalles: selectedDetalles.map((d) => {
          const base = { cantidad: d.cantidad };
          if (d.tipo === "producto") {
            return { ...base, idProducto: d.idProducto };
          }
          return { ...base, idCombo: d.idCombo };
        }),
      };

      const url = editingPromo ? `/api/promociones/${editingPromo.id}` : "/api/promociones";
      const method = editingPromo ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        if (json.error === "VALIDATION_ERROR" && Array.isArray(json.details)) {
          const msgs = json.details.map((d: { message?: string; path?: string[] }) => d.message || d.path?.join(".")).join("\n");
          showError(msgs);
        } else {
          showError(json.error || `Error al ${editingPromo ? "actualizar" : "crear"} promoción`);
        }
        return;
      }

      const savedPromo = json.data;
      if (savedPromo?.id) {
        await fetch("/api/admin/disponibilidad", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ tipo: "promocion", id: savedPromo.id, idSucursales: sucursalIds }),
        });
      }

      setSuccessMsg(editingPromo ? "Promoción actualizada correctamente" : "Promoción creada correctamente");
      setSuccessModalOpen(true);
      setLoading(true);
      fetchPromos();
    } catch {
      showError("Error de conexión al servidor");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && view === "grid") {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-center py-24"
      >
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500">
          <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Cargando promociones...
        </div>
      </motion.div>
    );
  }

  if (view === "form") {
    const isEditing = !!editingPromo;
    return (
      <motion.div
        key="form"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -16 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-black text-black uppercase tracking-tight">
              {isEditing ? "Editar Promoción" : "Agregar Promoción"}
            </h2>
            <p className="text-xs text-gray-500 font-semibold tracking-wide">
              {isEditing ? "Actualiza los datos de la promoción" : "Nueva promoción al catálogo"}
            </p>
          </div>
          <button
            onClick={() => { resetForm(); setView("grid"); }}
            className="text-xs font-bold text-gray-500 hover:text-gray-700 transition-colors uppercase tracking-wider"
          >
            &larr; Volver
          </button>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-xl border border-gray-200/60 p-6 md:p-8 space-y-6">
          {successMsg && (
            <div className="bg-green-50 border border-green-200 text-green-700 text-xs font-bold px-4 py-3 rounded-xl flex items-center gap-2">
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {successMsg}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-[11px] font-black text-black uppercase tracking-wider">Nombre *</label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej: Descuento del Buen Fin"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-black text-black uppercase tracking-wider">Tipo de Descuento *</label>
              <select
                value={tipoDescuento}
                onChange={(e) => setTipoDescuento(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-black focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all appearance-none"
              >
                <option value="Porcentaje">Porcentaje</option>
                <option value="PrecioEspecial">Precio Especial</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-black text-black uppercase tracking-wider">
                {tipoDescuento === "Porcentaje" ? "Porcentaje (%) *" : "Precio Especial ($) *"}
              </label>
              <div className="relative">
                {tipoDescuento === "PrecioEspecial" && (
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-400">$</span>
                )}
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max={tipoDescuento === "Porcentaje" ? "100" : undefined}
                  value={valorDescuento}
                  onChange={(e) => setValorDescuento(e.target.value)}
                  placeholder={tipoDescuento === "Porcentaje" ? "Ej: 15" : "0.00"}
                  className={`w-full ${tipoDescuento === "PrecioEspecial" ? "pl-8 pr-4" : "px-4"} py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all`}
                />
                {tipoDescuento === "Porcentaje" && (
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-400">%</span>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-black text-black uppercase tracking-wider">Inicio</label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={vigenciaInicio}
                  onChange={(e) => setVigenciaInicio(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-black focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all"
                />
                {isEditing && vigenciaInicio && (
                  <button
                    type="button"
                    onClick={() => { setVigenciaInicio(""); setVigenciaFin(""); }}
                    className="shrink-0 px-3 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-gray-400 hover:text-brand-red hover:border-brand-red/40 hover:bg-brand-red/5 transition-all"
                    title="Quitar vigencia (permanente)"
                    aria-label="Quitar vigencia"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" />
                    </svg>
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-black text-black uppercase tracking-wider">Fin</label>
              <input
                type="date"
                value={vigenciaFin}
                onChange={(e) => setVigenciaFin(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-black focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all"
              />
            </div>

            {!vigenciaInicio && !vigenciaFin && (
              <div className="md:col-span-2">
                <p className="text-[10px] text-gray-500 font-semibold flex items-center gap-1.5">
                  <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                  </svg>
                  Las fechas de vigencia están vacías, si se deja así significará que estará vigente para siempre
                </p>
              </div>
            )}

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[11px] font-black text-black uppercase tracking-wider">Descripción *</label>
              <textarea
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Describe los detalles de la promoción..."
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all resize-none"
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[11px] font-black text-black uppercase tracking-wider">
              Productos o Combos incluidos *
            </label>

            <div className="flex gap-2 mb-3">
              <button
                type="button"
                onClick={() => { setSelectedTipo("producto"); setSelectedItemId(""); }}
                className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl transition-all ${
                  selectedTipo === "producto"
                    ? "bg-brand-red text-white shadow-lg shadow-brand-red/20"
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                }`}
              >
                Productos
              </button>
              <button
                type="button"
                onClick={() => { setSelectedTipo("combo"); setSelectedItemId(""); }}
                className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl transition-all ${
                  selectedTipo === "combo"
                    ? "bg-brand-red text-white shadow-lg shadow-brand-red/20"
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                }`}
              >
                Combos
              </button>
            </div>

            <div className="flex gap-2">
              <select
                value={selectedItemId}
                onChange={(e) => setSelectedItemId(e.target.value)}
                className="flex-1 px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-black focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all appearance-none"
              >
                <option value="">Seleccionar {selectedTipo === "producto" ? "producto" : "combo"}</option>
                {selectedTipo === "producto"
                  ? allProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre} - ${p.precio}
                      </option>
                    ))
                  : allCombos.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nombre} - ${c.precio}
                      </option>
                    ))
                }
              </select>
              <button
                type="button"
                onClick={addDetalle}
                disabled={!selectedItemId}
                className="shrink-0 px-4 py-3 bg-brand-red text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Agregar
              </button>
            </div>

            {selectedDetalles.length > 0 && (
              <div className="bg-gray-50 rounded-2xl p-4 space-y-2">
                {selectedDetalles.map((det, i) => (
                  <div key={i} className="flex items-center justify-between gap-3 bg-white rounded-xl px-4 py-2.5 border border-gray-200/60">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                        det.tipo === "producto"
                          ? "bg-blue-100 text-blue-600"
                          : "bg-purple-100 text-purple-600"
                      }`}>
                        {det.tipo === "producto" ? "Prod" : "Combo"}
                      </span>
                      <p className="text-sm font-bold text-black truncate">{getDetalleNombre(det)}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => updateDetalleCantidad(i, Math.max(1, det.cantidad - 1))}
                          className="w-7 h-7 rounded-lg bg-gray-100 text-gray-600 font-bold hover:bg-gray-200 transition-colors flex items-center justify-center"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-sm font-bold text-black">{det.cantidad}</span>
                        <button
                          type="button"
                          onClick={() => updateDetalleCantidad(i, det.cantidad + 1)}
                          className="w-7 h-7 rounded-lg bg-gray-100 text-gray-600 font-bold hover:bg-gray-200 transition-colors flex items-center justify-center"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeDetalle(i)}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-black text-black uppercase tracking-wider">
              Imagen {isEditing && existingMultimedia.length > 0 ? `(${existingMultimedia.length} existente${existingMultimedia.length !== 1 ? "s" : ""})` : ""}
            </label>
            <label className="flex flex-col items-center justify-center w-full py-8 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/30 cursor-pointer hover:border-brand-red/40 hover:bg-brand-red/5 transition-all group">
              {imagenFiles.length > 0 ? (
                <div className="flex flex-col items-center gap-2">
                  <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke-width={1.5} stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-xs font-bold text-gray-600">{imagenFiles.length} archivo(s) seleccionado(s)</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <svg className="w-8 h-8 text-gray-500 group-hover:text-brand-red/60 transition-colors" fill="none" viewBox="0 0 24 24" stroke-width={1.5} stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.41a2.25 2.25 0 013.182 0l2.909 2.91m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                  </svg>
                  <span className="text-xs font-bold text-gray-500 group-hover:text-brand-red/60 transition-colors">
                    {isEditing ? "Agregar más imágenes" : "Seleccionar imágenes"}
                  </span>
                  <span className="text-[10px] text-gray-500 font-semibold">PNG, JPG, WebP — máx 5MB c/u · Resolución recomendada: 1200×800px (horizontal)</span>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  const files = e.target.files;
                  if (files) setImagenFiles(Array.from(files));
                }}
              />
            </label>

            {imagenFiles.length > 0 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mt-2">
                {imagenFiles.map((file, i) => (
                  <div
                    key={i}
                    draggable
                    onDragStart={() => setDragImgIndex(i)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      reorderImagenFiles(dragImgIndex ?? i, i);
                      setDragImgIndex(null);
                    }}
                    className={`relative group rounded-xl overflow-hidden border border-gray-200 cursor-grab active:cursor-grabbing ${dragImgIndex === i ? "ring-2 ring-brand-red/60 opacity-60" : ""}`}
                  >
                    <img
                      src={URL.createObjectURL(file)}
                      alt={file.name}
                      className="w-full h-20 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke-width={3} stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {isEditing && existingMultimedia.length > 0 && (
              <div className="mt-2">
                <p className="text-[10px] font-semibold text-gray-500 mb-2">
                  Imagen actual (arrastra para reordenar — la primera es la principal — usa ✕ para quitar):
                </p>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {existingMultimedia.map((mm, i) => (
                    <div
                      key={mm.idPromocionMultimedia}
                      draggable
                      onDragStart={() => setDragExistingIndex(i)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        reorderExistingMultimedia(dragExistingIndex ?? i, i);
                        setDragExistingIndex(null);
                      }}
                      className={`relative group rounded-xl overflow-hidden border border-gray-200 cursor-grab active:cursor-grabbing ${dragExistingIndex === i ? "ring-2 ring-brand-red/60 opacity-60" : ""}`}
                    >
                      <img src={mm.urlRecurso} alt={mm.altText ?? ""} className="w-full h-20 object-cover" />
                      {i === 0 && (
                        <span className="absolute bottom-1 left-1 text-[9px] font-black uppercase tracking-wider bg-brand-red text-white px-1.5 py-0.5 rounded-md shadow">
                          Principal
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setExistingMultimedia(existingMultimedia.filter((m) => m.idPromocionMultimedia !== mm.idPromocionMultimedia))}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke-width={3} stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-gray-100 pt-4">
            <SucursalSelector
              tipo="promocion"
              itemId={editingPromo?.id ?? null}
              onChange={setSucursalIds}
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-3 bg-brand-red text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-brand-red/20"
            >
              {submitting ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  {isEditing ? "Actualizando..." : "Guardando..."}
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                  {isEditing ? "Actualizar Promoción" : "Agregar Promoción"}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => { resetForm(); setView("grid"); }}
              className="px-6 py-3 bg-gray-100 text-gray-600 text-xs font-black uppercase tracking-wider rounded-xl hover:bg-gray-200 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </form>

        <AnimatePresence>
          {errorModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
              onClick={() => setErrorModalOpen(false)}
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
                    onClick={() => setErrorModalOpen(false)}
                    className="mt-6 w-full py-3 bg-brand-red text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-red-700 transition-colors shadow-lg shadow-brand-red/20"
                  >
                    Entendido
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {successModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
              onClick={() => { setSuccessModalOpen(false); resetForm(); setView("grid"); }}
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
                <div className="absolute bottom-0 left-0 w-40 h-40 bg-brand-red/5 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />

                <div className="relative p-8">
                  <div className="w-14 h-14 rounded-2xl bg-green-50 flex items-center justify-center mx-auto mb-5">
                    <svg className="w-7 h-7 text-green-600" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>

                  <h3 className="text-lg font-black text-black text-center uppercase tracking-tight mb-3">¡Éxito!</h3>

                  <div className="bg-green-50/50 rounded-2xl p-4 border border-green-100/50">
                    <p className="text-sm font-semibold text-green-700 text-center whitespace-pre-line leading-relaxed">
                      {successMsg}
                    </p>
                  </div>

                  <button
                    onClick={() => { setSuccessModalOpen(false); resetForm(); setView("grid"); }}
                    className="mt-6 w-full py-3 bg-brand-red text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-red-700 transition-colors shadow-lg shadow-brand-red/20"
                  >
                    Entendido
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  }

  return (
    <>
      <motion.div
        key="grid"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="space-y-8"
      >
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500 font-semibold">
            {promos.length} promoción{promos.length !== 1 ? "es" : ""} registrada{promos.length !== 1 ? "s" : ""}
          </p>
          <button
            onClick={() => setView("form")}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-red text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-red-700 transition-colors shadow-lg shadow-brand-red/20"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Agregar Promoción
          </button>
        </div>

        {promos.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24"
          >
            <svg className="w-16 h-16 mx-auto text-gray-200 mb-4" fill="none" viewBox="0 0 24 24" stroke-width={1} stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
            </svg>
            <p className="text-sm font-semibold text-gray-500">No hay promociones registradas</p>
            <p className="text-xs text-gray-500 font-semibold mt-1">Agrega tu primera promoción</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {promos.map((promo, idx) => {
              const imagen = promo.multimedia.find((m) => m.esPrincipal)?.urlRecurso ?? promo.multimedia[0]?.urlRecurso ?? null;
              const now = new Date();
              const fin = promo.vigenciaFin ? new Date(promo.vigenciaFin) : null;
              const isActive = !fin || (fin instanceof Date && !isNaN(fin.getTime()) && fin >= now);
              const itemCount = promo.detalles?.length ?? 0;
              return (
                <motion.button
                  key={promo.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.06 }}
                  onClick={() => setSelectedPromo(promo)}
                  className={`group bg-white rounded-2xl shadow-xl border overflow-hidden transition-all duration-300 text-left w-full cursor-pointer ${
                    !isActive
                      ? "grayscale opacity-70 border-gray-300"
                      : "border-gray-200/60 hover:shadow-xl hover:-translate-y-1"
                  }`}
                >
                  <div className="relative aspect-[3/2] overflow-hidden">
                    {imagen ? (
                      <>
                        <img
                          src={imagen}
                          alt={promo.nombre}
                          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                          loading="lazy"
                          width="600"
                          height="400"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
                      </>
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-brand-red/5 to-brand-orange/5 flex items-center justify-center">
                        <svg className="w-12 h-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke-width={1} stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
                        </svg>
                      </div>
                    )}
                    <div className="absolute top-3 right-3 z-20">
                      <span className="bg-white/90 text-brand-red text-[10px] font-black px-3 py-1 rounded-full shadow-md">
                        {promo.tipoDescuento === "Porcentaje" ? `${promo.valorDescuento}% OFF` : `$${promo.valorDescuento}`}
                      </span>
                    </div>
                    {!isActive && (
                      <div className="absolute top-5 -left-11 rotate-45 z-20 overflow-hidden bg-gray-700 text-white text-[11px] font-black uppercase tracking-widest px-12 py-1.5 shadow-lg">
                        <span className="absolute inset-0 bg-gradient-to-r from-gray-600 via-gray-700 to-gray-600" />
                        <span className="relative">VENCIDA</span>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h4 className="text-sm font-black text-black">{promo.nombre}</h4>
                    <p className="text-xs text-gray-500 font-semibold mt-1 line-clamp-2">{promo.descripcion}</p>
                    <div className="mt-2 flex items-center gap-2">
                      {itemCount > 0 && (
                        <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-2.5 py-0.5 rounded-full">
                          {itemCount} item{itemCount !== 1 ? "s" : ""}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-500 font-semibold mt-2">
                      {promo.vigenciaInicio && promo.vigenciaFin
                        ? `${new Date(promo.vigenciaInicio).toLocaleDateString("es-MX", { day: "numeric", month: "short" })} - ${new Date(promo.vigenciaFin).toLocaleDateString("es-MX", { year: "numeric", month: "short", day: "numeric" })}`
                        : "Vigente para siempre"}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </motion.div>

      <AnimatePresence>
        {selectedPromo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => setSelectedPromo(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 30 }}
              transition={{ type: "spring", duration: 0.5 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-200/60 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-48 h-48 bg-brand-red/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-40 h-40 bg-brand-orange/5 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />

              <div className="relative max-h-[90vh] overflow-y-auto">
                {selectedPromo.multimedia.length > 0 && (
                  <div className="relative aspect-[4/5] max-h-[45vh] w-full overflow-hidden bg-gray-900">
                    <motion.img
                      key={carouselIndex}
                      src={selectedPromo.multimedia[carouselIndex].urlRecurso}
                      alt={selectedPromo.nombre}
                      className="w-full h-full object-cover"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.4 }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                    {selectedPromo.multimedia.length > 1 && (
                      <>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setCarouselIndex((prev) => (prev === 0 ? selectedPromo.multimedia.length - 1 : prev - 1));
                          }}
                          className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-gray-700 hover:bg-white transition-all shadow-lg z-10"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                          </svg>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setCarouselIndex((prev) => (prev === selectedPromo.multimedia.length - 1 ? 0 : prev + 1));
                          }}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-gray-700 hover:bg-white transition-all shadow-lg z-10"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                          </svg>
                        </button>
                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                          {selectedPromo.multimedia.map((_, i) => (
                            <button
                              key={i}
                              onClick={(e) => { e.stopPropagation(); setCarouselIndex(i); }}
                              className={`w-2 h-2 rounded-full transition-all ${i === carouselIndex ? "bg-white w-4" : "bg-white/50"}`}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}

                <div className="p-6">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-xl font-black text-black uppercase tracking-tight">{selectedPromo.nombre}</h3>
                  </div>

                  {selectedPromo.descripcion && (
                    <p className="text-sm text-gray-600 font-semibold mt-2">{selectedPromo.descripcion}</p>
                  )}

                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between py-2 px-4 bg-gray-50 rounded-xl">
                      <span className="text-xs font-bold text-gray-500 uppercase">Descuento</span>
                      <span className="text-xs font-black text-black">
                        {selectedPromo.tipoDescuento === "Porcentaje" ? `${selectedPromo.valorDescuento}%` : `$${selectedPromo.valorDescuento}`}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2 px-4 bg-gray-50 rounded-xl">
                      <span className="text-xs font-bold text-gray-500 uppercase">Vigencia</span>
                      <span className="text-xs font-black text-black">
                        {selectedPromo.vigenciaInicio && selectedPromo.vigenciaFin
                          ? `${new Date(selectedPromo.vigenciaInicio).toLocaleDateString("es-MX", { day: "numeric", month: "short" })} - ${new Date(selectedPromo.vigenciaFin).toLocaleDateString("es-MX", { year: "numeric", month: "short", day: "numeric" })}`
                          : "Vigente para siempre"}
                      </span>
                    </div>
                  </div>

                  {selectedPromo.detalles && selectedPromo.detalles.length > 0 && (
                    <div className="mt-4">
                      <p className="text-[10px] font-black text-gray-500 uppercase tracking-wider mb-2">Items incluidos:</p>
                      <div className="bg-gray-50 rounded-xl p-3 space-y-1.5">
                        {selectedPromo.detalles.map((det) => (
                          <div key={det.idPromocionDetalle} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className={`text-[10px] font-black uppercase px-1.5 py-0.5 rounded ${
                                det.tipo === "producto"
                                  ? "bg-blue-100 text-blue-600"
                                  : "bg-purple-100 text-purple-600"
                              }`}>
                                {det.tipo === "producto" ? "P" : "C"}
                              </span>
                              <span className="text-xs font-bold text-black">{det.nombreItem}</span>
                            </div>
                            <span className="text-[11px] font-black text-brand-red">x{det.cantidad}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openEdit(selectedPromo);
                      }}
                      className="flex-1 py-3 rounded-xl bg-brand-red text-white text-xs font-black uppercase tracking-wider hover:bg-red-700 transition-colors shadow-lg shadow-brand-red/20"
                    >
                      Editar
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowDeleteConfirm(true);
                      }}
                      className="flex-1 py-3 rounded-xl border-2 border-red-200 text-red-500 text-xs font-black uppercase tracking-wider hover:bg-red-50 transition-colors"
                    >
                      Eliminar
                    </button>
                    <button
                      onClick={() => setSelectedPromo(null)}
                      className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-gray-500 text-xs font-black uppercase tracking-wider hover:bg-gray-50 transition-colors"
                    >
                      Cerrar
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowDeleteConfirm(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-gray-200/60 p-6 text-center"
            >
              <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={1.8} stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                </svg>
              </div>
              <h3 className="text-lg font-black text-gray-800 uppercase">¿Eliminar promoción?</h3>
              <p className="text-sm text-gray-500 font-semibold mt-2">Esta acción no se puede deshacer.</p>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-sm font-black uppercase text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex-1 py-3 rounded-xl bg-brand-red text-sm font-black uppercase text-white hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  {deleting ? "Eliminando..." : "Eliminar"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}