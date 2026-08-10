import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SucursalSelector from "./SucursalSelector";

type MultimediaItem = {
  idComboMultimedia: number;
  idCombo: number;
  nombre: string;
  descripcion: string | null;
  tipoArchivo: string;
  urlRecurso: string;
  altText: string | null;
  esPrincipal: boolean;
};

type DetalleItem = {
  idComboDetalle: number;
  idCombo: number;
  idProducto: number;
  nombreProducto: string;
  cantidad: number;
};

type Combo = {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: string;
  vigenciaHasta: string | null;
  multimedia: MultimediaItem[];
  detalles: DetalleItem[];
};

type ProductOption = {
  id: number;
  nombre: string;
  precio: string;
};

export default function Combos() {
  const [view, setView] = useState<"grid" | "form">("grid");
  const [combos, setCombos] = useState<Combo[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingCombo, setEditingCombo] = useState<Combo | null>(null);

  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState("");
  const [vigenciaHasta, setVigenciaHasta] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorModalMessage, setErrorModalMessage] = useState("");
  const [successModalOpen, setSuccessModalOpen] = useState(false);

  const [selectedCombo, setSelectedCombo] = useState<Combo | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [allProducts, setAllProducts] = useState<ProductOption[]>([]);
  const [selectedDetalles, setSelectedDetalles] = useState<{ idProducto: number; cantidad: number }[]>([]);
  const [selectedProductId, setSelectedProductId] = useState("");

  const [imagenFiles, setImagenFiles] = useState<File[]>([]);
  const [existingMultimedia, setExistingMultimedia] = useState<MultimediaItem[]>([]);
  const [dragImgIndex, setDragImgIndex] = useState<number | null>(null);
  const [dragExistingIndex, setDragExistingIndex] = useState<number | null>(null);

  const [carouselIndex, setCarouselIndex] = useState(0);
  const [sucursalIds, setSucursalIds] = useState<number[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchCombos = async () => {
    try {
      const res = await fetch("/api/combos", { credentials: "include" });
      const json = await res.json();
      if (json.success) setCombos(json.data);
    } catch {
      console.error("Error al obtener combos");
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/products", { credentials: "include" });
      const json = await res.json();
      if (json.success) setAllProducts(json.data);
    } catch {
      console.error("Error al obtener productos");
    }
  };

  useEffect(() => {
    fetchCombos();
  }, []);

  useEffect(() => {
    if (view === "form") fetchProducts();
  }, [view]);

  useEffect(() => {
    if (!selectedCombo) return;
    setCarouselIndex(0);
    const mm = selectedCombo.multimedia;
    if (mm.length <= 1) return;
    const timer = setInterval(() => setCarouselIndex((prev) => (prev + 1) % mm.length), 3500);
    return () => clearInterval(timer);
  }, [selectedCombo]);

  const showError = (msg: string) => {
    setErrorModalMessage(msg);
    setErrorModalOpen(true);
  };

  const resetForm = () => {
    setNombre("");
    setDescripcion("");
    setPrecio("");
    setVigenciaHasta("");
    setEditingCombo(null);
    setSelectedDetalles([]);
    setSelectedProductId("");
    setImagenFiles([]);
    setExistingMultimedia([]);
    setCarouselIndex(0);
    setSuccessMsg("");
    setErrorModalOpen(false);
    setErrorModalMessage("");
    setSuccessModalOpen(false);
    setDragImgIndex(null);
    setDragExistingIndex(null);
    setSucursalIds([]);
  };

  const openEdit = async (combo: Combo) => {
    setEditingCombo(combo);
    setNombre(combo.nombre);
    setDescripcion(combo.descripcion ?? "");
    setPrecio(combo.precio);
    setVigenciaHasta(combo.vigenciaHasta ?? "");
    setSelectedDetalles(combo.detalles.map((d) => ({ idProducto: d.idProducto, cantidad: d.cantidad })));
    setExistingMultimedia(combo.multimedia);
    setSelectedCombo(null);
    setView("form");
    if (!allProducts.length) fetchProducts();
  };

  const handleDelete = async () => {
    if (!selectedCombo) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/combos/${selectedCombo.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showError(json.error || "Error al eliminar combo");
        return;
      }
      setShowDeleteConfirm(false);
      setSelectedCombo(null);
      setLoading(true);
      fetchCombos();
    } catch {
      showError("Error de conexión al servidor");
    } finally {
      setDeleting(false);
    }
  };

  const addDetalle = () => {
    if (!selectedProductId) return;
    const id = parseInt(selectedProductId);
    if (selectedDetalles.some((d) => d.idProducto === id)) return;
    setSelectedDetalles([...selectedDetalles, { idProducto: id, cantidad: 1 }]);
    setSelectedProductId("");
  };

  const removeDetalle = (idProducto: number) => {
    setSelectedDetalles(selectedDetalles.filter((d) => d.idProducto !== idProducto));
  };

  const updateDetalleCantidad = (idProducto: number, cantidad: number) => {
    setSelectedDetalles(selectedDetalles.map((d) => d.idProducto === idProducto ? { ...d, cantidad } : d));
  };

  const removeImage = (index: number) => {
    setImagenFiles(imagenFiles.filter((_, i) => i !== index));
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg("");

    if (!nombre.trim()) { showError("El nombre es requerido"); return; }
    if (!descripcion.trim()) { showError("La descripción es requerida"); return; }
    if (!precio || isNaN(parseFloat(precio)) || parseFloat(precio) < 0) { showError("Ingresa un precio válido"); return; }
    if (vigenciaHasta) {
      const vigenciaDate = new Date(vigenciaHasta + "T23:59:59");
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (vigenciaDate < today) { showError("La fecha de vigencia debe ser igual o posterior a hoy"); return; }
    }
    if (selectedDetalles.length === 0) { showError("Debe agregar al menos un producto al combo"); return; }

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

      if (editingCombo) {
        const originalIds = (editingCombo.multimedia ?? []).map((m) => m.idComboMultimedia).join(",");
        const currentIds = existingMultimedia.map((m) => m.idComboMultimedia).join(",");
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
        precio,
        vigenciaHasta: vigenciaHasta || null,
        multimedia,
        detalles: selectedDetalles,
      };

      const url = editingCombo ? `/api/combos/${editingCombo.id}` : "/api/combos";
      const method = editingCombo ? "PATCH" : "POST";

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
          showError(json.error || `Error al ${editingCombo ? "actualizar" : "crear"} combo`);
        }
        return;
      }

      const savedCombo = json.data;
      if (savedCombo?.id) {
        await fetch("/api/admin/disponibilidad", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ tipo: "combo", id: savedCombo.id, idSucursales: sucursalIds }),
        });
      }

      setSuccessMsg(editingCombo ? "Combo actualizado correctamente" : "Combo creado correctamente");
      setSuccessModalOpen(true);
      setLoading(true);
      fetchCombos();
    } catch {
      showError("Error de conexión al servidor");
    } finally {
      setSubmitting(false);
    }
  };

  const allMedia = (selectedCombo?.multimedia ?? []).concat(
    existingMultimedia.filter((m) => selectedCombo?.multimedia?.every((sm) => sm.idComboMultimedia !== m.idComboMultimedia) ?? true),
  );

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
          Cargando combos...
        </div>
      </motion.div>
    );
  }

  if (view === "form") {
    const isEditing = !!editingCombo;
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
              {isEditing ? "Editar Combo" : "Agregar Combo"}
            </h2>
            <p className="text-xs text-gray-500 font-semibold tracking-wide">
              {isEditing ? "Actualiza los datos del combo" : "Nuevo combo al catálogo"}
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
                placeholder="Ej: Combo Familiar"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-black text-black uppercase tracking-wider">Precio *</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-400">$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={precio}
                  onChange={(e) => {
                    const v = e.target.value;
                    setPrecio(v === "" ? v : String(Math.round(parseFloat(v) * 100) / 100));
                  }}
                  placeholder="0.00"
                  className="w-full pl-8 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-black text-black uppercase tracking-wider">Vigencia hasta</label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={vigenciaHasta}
                  onChange={(e) => setVigenciaHasta(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-black focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all"
                />
                {isEditing && vigenciaHasta && (
                  <button
                    type="button"
                    onClick={() => setVigenciaHasta("")}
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
              {!vigenciaHasta && (
                <p className="text-[10px] text-gray-500 font-semibold flex items-center gap-1.5">
                  <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                  </svg>
                  La fecha de vigencia está vacía, si se deja así significará que estará vigente para siempre
                </p>
              )}
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[11px] font-black text-black uppercase tracking-wider">Descripción *</label>
              <textarea
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Breve descripción del combo..."
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all resize-none"
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[11px] font-black text-black uppercase tracking-wider">
              Productos incluidos *
            </label>
            <div className="flex gap-2">
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="flex-1 px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-black focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all appearance-none"
              >
                <option value="">Seleccionar producto</option>
                {allProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} - ${p.precio}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={addDetalle}
                disabled={!selectedProductId}
                className="shrink-0 px-4 py-3 bg-brand-red text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Agregar
              </button>
            </div>

            {selectedDetalles.length > 0 && (
              <div className="bg-gray-50 rounded-2xl p-4 space-y-2">
                {selectedDetalles.map((det) => {
                  const prod = allProducts.find((p) => p.id === det.idProducto);
                  return (
                    <div key={det.idProducto} className="flex items-center justify-between gap-3 bg-white rounded-xl px-4 py-2.5 border border-gray-200/60">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-black truncate">{prod?.nombre ?? "Producto"}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateDetalleCantidad(det.idProducto, Math.max(1, det.cantidad - 1))}
                            className="w-7 h-7 rounded-lg bg-gray-100 text-gray-600 font-bold hover:bg-gray-200 transition-colors flex items-center justify-center"
                          >
                            -
                          </button>
                          <span className="w-8 text-center text-sm font-bold text-black">{det.cantidad}</span>
                          <button
                            type="button"
                            onClick={() => updateDetalleCantidad(det.idProducto, det.cantidad + 1)}
                            className="w-7 h-7 rounded-lg bg-gray-100 text-gray-600 font-bold hover:bg-gray-200 transition-colors flex items-center justify-center"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeDetalle(det.idProducto)}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-black text-black uppercase tracking-wider">
              Imágenes {isEditing && existingMultimedia.length > 0 ? `(${existingMultimedia.length} existentes)` : ""}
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
                  Imágenes actuales (arrastra para reordenar — la primera es la principal — usa ✕ para quitar):
                </p>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {existingMultimedia.map((mm, i) => (
                    <div
                      key={mm.idComboMultimedia}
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
                        onClick={() => setExistingMultimedia(existingMultimedia.filter((m) => m.idComboMultimedia !== mm.idComboMultimedia))}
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
              tipo="combo"
              itemId={editingCombo?.id ?? null}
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
                  {isEditing ? "Actualizar Combo" : "Agregar Combo"}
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
            {combos.length} combo{combos.length !== 1 ? "s" : ""} registrado{combos.length !== 1 ? "s" : ""}
          </p>
          <button
            onClick={() => setView("form")}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-red text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-red-700 transition-colors shadow-lg shadow-brand-red/20"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Agregar Combo
          </button>
        </div>

        {combos.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24"
          >
            <svg className="w-16 h-16 mx-auto text-gray-200 mb-4" fill="none" viewBox="0 0 24 24" stroke-width={1} stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
            </svg>
            <p className="text-sm font-semibold text-gray-500">No hay combos registrados</p>
            <p className="text-xs text-gray-500 font-semibold mt-1">Agrega tu primer combo</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {combos.map((combo, idx) => {
              const imagen = combo.multimedia.find((m) => m.esPrincipal)?.urlRecurso ?? combo.multimedia[0]?.urlRecurso ?? null;
              const ahorro = 0;
              return (
                <motion.button
                  key={combo.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.06 }}
                  onClick={() => setSelectedCombo(combo)}
                  className="group bg-white rounded-2xl shadow-xl border border-gray-200/60 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 text-left w-full cursor-pointer"
                >
                  <div className="relative aspect-[3/2] overflow-hidden">
                    {imagen ? (
                      <>
                        <img
                          src={imagen}
                          alt={combo.nombre}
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
                        ${combo.precio}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <h4 className="text-sm font-black text-black">{combo.nombre}</h4>
                    <p className="text-[11px] text-gray-500 font-semibold mt-0.5 leading-tight">
                      {combo.descripcion ?? "Sin descripción"}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-2.5 py-0.5 rounded-full">
                        {combo.detalles.length} producto{combo.detalles.length !== 1 ? "s" : ""}
                      </span>
                      {combo.multimedia.length > 1 && (
                        <span className="text-[10px] font-bold text-blue-500 bg-blue-50 px-2.5 py-0.5 rounded-full">
                          {combo.multimedia.length} img
                        </span>
                      )}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Detail modal */}
      <AnimatePresence>
        {selectedCombo && !showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => setSelectedCombo(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 30 }}
              transition={{ type: "spring", duration: 0.5 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-200/60 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-56 h-56 bg-brand-red/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-orange/5 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />

              <div className="relative max-h-[90vh] overflow-y-auto">
                {/* Carousel */}
                <div className="relative aspect-[4/5] max-h-[45vh] w-full overflow-hidden bg-gray-900">
                  {selectedCombo.multimedia.length > 0 ? (
                    <>
                      <motion.img
                        key={carouselIndex}
                        src={selectedCombo.multimedia[carouselIndex].urlRecurso}
                        alt={selectedCombo.multimedia[carouselIndex].altText ?? ""}
                        className="w-full h-full object-cover"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.4 }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                      {selectedCombo.multimedia.length > 1 && (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setCarouselIndex((prev) => (prev === 0 ? selectedCombo.multimedia.length - 1 : prev - 1));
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
                              setCarouselIndex((prev) => (prev === selectedCombo.multimedia.length - 1 ? 0 : prev + 1));
                            }}
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-gray-700 hover:bg-white transition-all shadow-lg z-10"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                            </svg>
                          </button>
                          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                            {selectedCombo.multimedia.map((_, i) => (
                              <button
                                key={i}
                                onClick={(e) => { e.stopPropagation(); setCarouselIndex(i); }}
                                className={`w-2 h-2 rounded-full transition-all ${i === carouselIndex ? "bg-white w-4" : "bg-white/50"}`}
                              />
                            ))}
                          </div>
                        </>
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <svg className="w-16 h-16 text-gray-500" fill="none" viewBox="0 0 24 24" stroke-width={1} stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
                      </svg>
                    </div>
                  )}
                  <button
                    onClick={() => setSelectedCombo(null)}
                    className="absolute top-4 left-4 z-20 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-gray-600 hover:text-gray-900 transition-all shadow-lg"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="relative px-6 pb-6 -mt-6 z-20">
                  <div className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-5 space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-black text-black leading-tight break-words">
                          {selectedCombo.nombre}
                        </h3>
                        <div className="w-8 h-0.5 bg-brand-red rounded-full mt-2" />
                      </div>
                      <span className="shrink-0 bg-gradient-to-br from-brand-red to-brand-dark-red text-white text-sm font-black px-4 py-1.5 rounded-xl shadow-lg shadow-brand-red/20">
                        ${selectedCombo.precio}
                      </span>
                    </div>

                    {selectedCombo.vigenciaHasta && (
                      <div className="bg-gray-50 rounded-xl p-3">
                        <p className="text-gray-500 text-[11px] font-bold uppercase tracking-wider mb-0.5">Vigencia</p>
                        <p className="font-black text-black text-sm">{selectedCombo.vigenciaHasta}</p>
                      </div>
                    )}

                    {selectedCombo.descripcion && (
                      <p className="text-xs text-gray-600 font-semibold leading-relaxed">
                        {selectedCombo.descripcion}
                      </p>
                    )}

                    {selectedCombo.detalles.length > 0 && (
                      <div>
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-wider mb-2">Productos incluidos:</p>
                        <div className="bg-gray-50 rounded-xl p-3 space-y-1.5">
                          {selectedCombo.detalles.map((det) => (
                            <div key={det.idComboDetalle} className="flex items-center justify-between">
                              <span className="text-xs font-bold text-black">{det.nombreProducto}</span>
                              <span className="text-[11px] font-black text-brand-red">x{det.cantidad}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex gap-3 pt-1">
                      <button
                        onClick={() => openEdit(selectedCombo)}
                        className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 bg-black text-white text-[11px] font-black uppercase tracking-wider rounded-xl hover:bg-gray-800 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                        </svg>
                        Editar
                      </button>
                      <button
                        onClick={() => setShowDeleteConfirm(true)}
                        className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 bg-red-50 text-brand-red text-[11px] font-black uppercase tracking-wider rounded-xl hover:bg-red-100 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                        </svg>
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete confirmation modal */}
      <AnimatePresence>
        {showDeleteConfirm && selectedCombo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowDeleteConfirm(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 30 }}
              transition={{ type: "spring", duration: 0.5 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-gray-200/60 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-40 h-40 bg-brand-red/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-36 h-36 bg-brand-orange/5 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />

              <div className="relative p-8 text-center">
                <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-5">
                  <svg className="w-8 h-8 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                  </svg>
                </div>

                <h3 className="text-lg font-black text-black uppercase tracking-tight mb-2">
                  ¿Eliminar combo?
                </h3>
                <p className="text-sm text-gray-500 font-semibold mb-6">
                  Esto eliminará <span className="font-black text-black">{selectedCombo.nombre}</span> permanentemente.
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    disabled={deleting}
                    className="flex-1 py-3 bg-gray-100 text-gray-600 text-xs font-black uppercase tracking-wider rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3 bg-brand-red text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50 shadow-lg shadow-brand-red/20"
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
    </>
  );
}
