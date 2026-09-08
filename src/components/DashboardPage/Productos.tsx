import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SucursalSelector from "./SucursalSelector";

type MultimediaItem = {
  idProductoMultimedia: number;
  idProducto: number;
  nombre: string;
  descripcion: string | null;
  tipoArchivo: string;
  urlRecurso: string;
  altText: string | null;
  esPrincipal: boolean;
};

type Product = {
  id: number;
  idCategoria: number;
  nombreCategoria: string;
  nombre: string;
  descripcion: string | null;
  gramaje: string | null;
  precio: string;
  vigenciaHasta: string | null;
  imagen: string | null;
  multimedia: MultimediaItem[];
};

type Category = {
  idCategoria: number;
  nombre: string;
  descripcion: string | null;
  tipoCategoria: string;
};

const categoryColors: Record<string, { badge: string; bg: string }> = {
  BIRRIA: { badge: "text-brand-red bg-brand-red/10", bg: "bg-brand-red/5" },
  TACOS: { badge: "text-brand-orange bg-brand-orange/10", bg: "bg-brand-orange/5" },
  TORTAS: { badge: "text-yellow-800 bg-brand-yellow/20", bg: "bg-brand-yellow/10" },
};

const defaultColor = { badge: "text-gray-700 bg-gray-100", bg: "bg-gray-50" };

export default function Productos() {
  const [view, setView] = useState<"grid" | "form">("grid");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [gramaje, setGramaje] = useState("");
  const [precio, setPrecio] = useState("");
  const [vigenciaHasta, setVigenciaHasta] = useState("");
  const [idCategoria, setIdCategoria] = useState("");
  const [imagenFiles, setImagenFiles] = useState<File[]>([]);
  const [existingMultimedia, setExistingMultimedia] = useState<MultimediaItem[]>([]);
  const [dragImgIndex, setDragImgIndex] = useState<number | null>(null);
  const [dragExistingIndex, setDragExistingIndex] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorModalMessage, setErrorModalMessage] = useState("");
  const [successModalOpen, setSuccessModalOpen] = useState(false);

  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCatNombre, setNewCatNombre] = useState("");
  const [newCatDescripcion, setNewCatDescripcion] = useState("");
  const [newCatTipo, setNewCatTipo] = useState<"comida" | "bebida">("comida");
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [catError, setCatError] = useState("");

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [allGrupos, setAllGrupos] = useState<{ idGrupo: number; nombre: string }[]>([]);
  const [selectedGrupoIds, setSelectedGrupoIds] = useState<number[]>([]);
  const [sucursalIds, setSucursalIds] = useState<number[]>([]);

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/products", { credentials: "include" });
      const json = await res.json();
      if (json.success) setProducts(json.data);
    } catch {
      console.error("Error al obtener productos");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories", { credentials: "include" });
      const json = await res.json();
      if (json.success) setCategories(json.data);
    } catch {
      console.error("Error al obtener categorías");
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  useEffect(() => {
    if (!selectedProduct) return;
    setCarouselIndex(0);
    const mm = selectedProduct.multimedia;
    if (mm.length <= 1) return;
    const timer = setInterval(() => setCarouselIndex((prev) => (prev + 1) % mm.length), 3500);
    return () => clearInterval(timer);
  }, [selectedProduct]);

  useEffect(() => {
    if (view === "form") {
      setSelectedGrupoIds([]);
      const selectedCat = categories.find((c) => String(c.idCategoria) === idCategoria);
      const tipo = selectedCat?.tipoCategoria ?? "comida";
      const fetchGrupos = async () => {
        try {
          const res = await fetch(`/api/topping-groups?tipoCategoria=${tipo}`, { credentials: "include" });
          const json = await res.json();
          if (json.success) setAllGrupos(json.data);
        } catch {
          setAllGrupos([]);
        }
      };
      fetchGrupos();
    }
  }, [view, idCategoria, categories]);

  const showError = (msg: string) => {
    setErrorModalMessage(msg);
    setErrorModalOpen(true);
  };

  const resetForm = () => {
    setNombre("");
    setDescripcion("");
    setGramaje("");
    setPrecio("");
    setVigenciaHasta("");
    setIdCategoria("");
    setImagenFiles([]);
    setExistingMultimedia([]);
    setEditingProduct(null);
    setSelectedGrupoIds([]);
    setCarouselIndex(0);
    setSuccessMsg("");
    setErrorModalOpen(false);
    setErrorModalMessage("");
    setSuccessModalOpen(false);
    setDragImgIndex(null);
    setDragExistingIndex(null);
    setShowNewCategory(false);
    setNewCatNombre("");
    setNewCatDescripcion("");
    setCatError("");
    setSucursalIds([]);
  };

  const openEdit = async (product: Product) => {
    setEditingProduct(product);
    setNombre(product.nombre);
    setDescripcion(product.descripcion ?? "");
    setGramaje(product.gramaje ?? "");
    setPrecio(product.precio);
    setVigenciaHasta(product.vigenciaHasta ?? "");
    setIdCategoria(String(product.idCategoria));
    setImagenFiles([]);
    setExistingMultimedia(product.multimedia ?? []);
    setCarouselIndex(0);
    setSelectedProduct(null);
    setView("form");

    try {
      const res = await fetch(`/api/products/${product.id}/topping-groups`, {
        credentials: "include",
      });
      const json = await res.json();
      if (json.success) setSelectedGrupoIds(json.data.map((g: { idGrupo: number }) => g.idGrupo));
    } catch {
      setSelectedGrupoIds([]);
    }
  };

  const handleDelete = async () => {
    if (!selectedProduct) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/products/${selectedProduct.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showError(json.error || "Error al eliminar producto");
        return;
      }
      setShowDeleteConfirm(false);
      setSelectedProduct(null);
      setLoading(true);
      fetchProducts();
    } catch {
      showError("Error de conexión al servidor");
    } finally {
      setDeleting(false);
    }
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

    if (!idCategoria) {
      showError("Selecciona una categoría");
      return;
    }
    if (!nombre.trim()) {
      showError("El nombre es requerido");
      return;
    }
    if (!descripcion.trim()) {
      showError("La descripción es requerida");
      return;
    }
    if (!gramaje.trim()) {
      showError("El gramaje es requerido");
      return;
    }
    if (!precio || isNaN(parseFloat(precio)) || parseFloat(precio) < 0) {
      showError("Ingresa un precio válido");
      return;
    }
    if (vigenciaHasta) {
      const vigenciaDate = new Date(vigenciaHasta + "T23:59:59");
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (vigenciaDate < today) {
        showError("La fecha de vigencia debe ser igual o posterior a hoy");
        return;
      }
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

      if (editingProduct) {
        const originalIds = (editingProduct.multimedia ?? []).map((m) => m.idProductoMultimedia).join(",");
        const currentIds = existingMultimedia.map((m) => m.idProductoMultimedia).join(",");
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
        idCategoria: parseInt(idCategoria),
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        gramaje: gramaje.trim(),
        precio,
        vigenciaHasta: vigenciaHasta || null,
        multimedia,
      };

      const url = editingProduct
        ? `/api/products/${editingProduct.id}`
        : "/api/products";
      const method = editingProduct ? "PATCH" : "POST";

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
          showError(json.error || `Error al ${editingProduct ? "actualizar" : "crear"} producto`);
        }
        return;
      }

      const savedProduct = json.data;
      if (savedProduct?.id && (editingProduct || selectedGrupoIds.length > 0)) {
        const syncRes = await fetch(`/api/products/${savedProduct.id}/topping-groups`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ grupoIds: selectedGrupoIds }),
        });
        const syncJson = await syncRes.json();
        if (!syncRes.ok || !syncJson.success) {
          showError("Producto guardado, pero error al asignar grupos de toppings");
          return;
        }
      }

      if (savedProduct?.id) {
        await fetch("/api/admin/disponibilidad", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ tipo: "producto", id: savedProduct.id, idSucursales: sucursalIds }),
        });
      }

      setSuccessMsg(editingProduct ? "Producto actualizado correctamente" : "Producto creado correctamente");
      setSuccessModalOpen(true);
      setLoading(true);
      fetchProducts();
    } catch {
      showError("Error de conexión al servidor");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateCategory = async () => {
    setCatError("");
    if (!newCatNombre.trim()) return;

    setCreatingCategory(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          nombre: newCatNombre.trim(),
          descripcion: newCatDescripcion.trim() || undefined,
          tipoCategoria: newCatTipo,
        }),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        setCatError(
          json.error === "CATEGORY_ALREADY_EXISTS"
            ? "Esa categoría ya existe"
            : json.error || "Error al crear categoría",
        );
        return;
      }

      setIdCategoria(String(json.data.idCategoria));
      setShowNewCategory(false);
      setNewCatNombre("");
      setNewCatDescripcion("");
      await fetchCategories();
    } catch {
      setCatError("Error de conexión");
    } finally {
      setCreatingCategory(false);
    }
  };

  const grouped = products.reduce<Record<string, Product[]>>((acc, p) => {
    if (!acc[p.nombreCategoria]) acc[p.nombreCategoria] = [];
    acc[p.nombreCategoria].push(p);
    return acc;
  }, {});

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
          Cargando productos...
        </div>
      </motion.div>
    );
  }

  if (view === "form") {
    const isEditing = !!editingProduct;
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
              {isEditing ? "Editar Producto" : "Agregar Producto"}
            </h2>
            <p className="text-xs text-gray-500 font-semibold tracking-wide">
              {isEditing ? "Actualiza los datos del producto" : "Nuevo producto al catálogo"}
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
                placeholder="Ej: Birria de Res"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-black text-black uppercase tracking-wider">Categoría *</label>
              <div className="flex gap-2">
                <select
                  value={idCategoria}
                  onChange={(e) => setIdCategoria(e.target.value)}
                  className="flex-1 w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-black focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all appearance-none"
                  required
                >
                  <option value="">Seleccionar categoría</option>
                  {categories.map((cat) => (
                    <option key={cat.idCategoria} value={cat.idCategoria}>
                      {cat.nombre}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowNewCategory(!showNewCategory)}
                  className="shrink-0 px-3 py-3 rounded-xl border border-dashed border-gray-300 text-gray-400 hover:text-brand-red hover:border-brand-red/40 hover:bg-brand-red/5 transition-all"
                  title="Agregar nueva categoría"
                  aria-label="Agregar nueva categoría"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                </button>
              </div>

              {showNewCategory && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-3 p-4 rounded-xl border border-gray-200 bg-gray-50/50 space-y-3"
                >
                  <p className="text-[10px] font-black text-black uppercase tracking-wider">Nueva categoría</p>
                  {catError && (
                    <div className="text-red-600 text-[10px] font-bold">{catError}</div>
                  )}
                  <input
                    type="text"
                    value={newCatNombre}
                    onChange={(e) => setNewCatNombre(e.target.value)}
                    placeholder="Nombre de la categoría"
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red"
                  />
                  <input
                    type="text"
                    value={newCatDescripcion}
                    onChange={(e) => setNewCatDescripcion(e.target.value)}
                    placeholder="Descripción (opcional)"
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red"
                  />
                  <div>
                    <label className="text-[10px] font-black text-black uppercase tracking-wider mb-1 block">Tipo</label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setNewCatTipo("comida")}
                        className={`flex-1 px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider border-2 transition-all ${
                          newCatTipo === "comida"
                            ? "bg-brand-red/10 border-brand-red text-brand-red"
                            : "bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300"
                        }`}
                      >
                        Comida
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewCatTipo("bebida")}
                        className={`flex-1 px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider border-2 transition-all ${
                          newCatTipo === "bebida"
                            ? "bg-brand-red/10 border-brand-red text-brand-red"
                            : "bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300"
                        }`}
                      >
                        Bebida
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleCreateCategory}
                      disabled={creatingCategory || !newCatNombre.trim()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand-red text-white text-[10px] font-black uppercase tracking-wider rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {creatingCategory ? "Guardando..." : "Guardar"}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setShowNewCategory(false); setNewCatNombre(""); setNewCatDescripcion(""); setNewCatTipo("comida"); setCatError(""); }}
                      className="px-4 py-2 bg-gray-200 text-gray-600 text-[10px] font-black uppercase tracking-wider rounded-lg hover:bg-gray-300 transition-colors"
                    >
                      Cancelar
                    </button>
                  </div>
                </motion.div>
              )}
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
              <label className="text-[11px] font-black text-black uppercase tracking-wider">Gramaje</label>
              <input
                type="text"
                value={gramaje}
                onChange={(e) => setGramaje(e.target.value)}
                placeholder="Ej: 500g, 1L, 4 piezas"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all"
              />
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
              <label className="text-[11px] font-black text-black uppercase tracking-wider">Descripción</label>
              <textarea
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Breve descripción del producto..."
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all resize-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-black text-black uppercase tracking-wider">
              Imágenes {editingProduct && existingMultimedia.length > 0 ? `(${existingMultimedia.length} existentes)` : ""}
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
                    {editingProduct ? "Agregar más imágenes" : "Seleccionar imágenes"}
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
                      onClick={() => setImagenFiles(imagenFiles.filter((_, idx) => idx !== i))}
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

            {editingProduct && existingMultimedia.length > 0 && (
              <div className="mt-2">
                <p className="text-[10px] font-semibold text-gray-500 mb-2">
                  Imágenes actuales (arrastra para reordenar — la primera es la principal — usa ✕ para quitar):
                </p>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {existingMultimedia.map((mm, i) => (
                    <div
                      key={mm.idProductoMultimedia}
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
                        onClick={() => setExistingMultimedia(existingMultimedia.filter((m) => m.idProductoMultimedia !== mm.idProductoMultimedia))}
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

          {/* Topping groups */}
          {allGrupos.length > 0 && (
            <div className="space-y-2.5">
              <label className="text-[11px] font-black text-black uppercase tracking-wider">
                Grupos de Toppings
              </label>
              <p className="text-[10px] text-gray-500 font-semibold -mt-1">
                Selecciona los grupos de toppings disponibles para este producto
              </p>
              <div className="flex flex-wrap gap-2">
                {allGrupos.map((g) => {
                  const selected = selectedGrupoIds.includes(g.idGrupo);
                  return (
                    <button
                      key={g.idGrupo}
                      type="button"
                      onClick={() =>
                        setSelectedGrupoIds(
                          selected
                            ? selectedGrupoIds.filter((id) => id !== g.idGrupo)
                            : [...selectedGrupoIds, g.idGrupo],
                        )
                      }
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border-2 transition-all ${
                        selected
                          ? "bg-brand-red/10 border-brand-red text-brand-red"
                          : "bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300"
                      }`}
                    >
                      {selected && (
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke-width={3} stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                      )}
                      {g.nombre}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="border-t border-gray-100 pt-4">
            <SucursalSelector
              tipo="producto"
              itemId={editingProduct?.id ?? null}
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
                  {isEditing ? "Actualizar Producto" : "Agregar Producto"}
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
            {products.length} producto{products.length !== 1 ? "s" : ""} registrado{products.length !== 1 ? "s" : ""}
          </p>
          <button
            onClick={() => setView("form")}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-red text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-red-700 transition-colors shadow-lg shadow-brand-red/20"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Agregar Producto
          </button>
        </div>

        {Object.keys(grouped).length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24"
          >
            <svg className="w-16 h-16 mx-auto text-gray-200 mb-4" fill="none" viewBox="0 0 24 24" stroke-width={1} stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
            </svg>
            <p className="text-sm font-semibold text-gray-500">No hay productos registrados</p>
            <p className="text-xs text-gray-500 font-semibold mt-1">Agrega tu primer producto</p>
          </motion.div>
        ) : (
          Object.entries(grouped).map(([categoryName, items], catIndex) => {
            const colors = categoryColors[categoryName] ?? defaultColor;
            let delayOffset = catIndex * 0.3;

            return (
              <div key={categoryName}>
                <h3 className="text-sm font-black text-black uppercase tracking-wider mb-4">
                  {categoryName}{" "}
                  <span className="text-gray-400 font-bold ml-2">({items.length})</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {items.map((product, idx) => (
                    <motion.button
                      key={product.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: delayOffset + idx * 0.06 }}
                      onClick={() => setSelectedProduct(product)}
                      className="group bg-white rounded-2xl shadow-xl border border-gray-200/60 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 text-left w-full cursor-pointer"
                    >
                      <div className="relative aspect-[3/2] overflow-hidden">
                        {product.imagen ? (
                          <>
                            <img
                              src={product.imagen}
                              alt={product.nombre}
                              className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                              loading="lazy"
                              width="600"
                              height="400"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
                          </>
                        ) : (
                          <div className={`w-full h-full ${colors.bg} flex items-center justify-center`}>
                            <svg className="w-12 h-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke-width={1} stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.41a2.25 2.25 0 013.182 0l2.909 2.91m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                            </svg>
                          </div>
                        )}
                        <div className="absolute top-3 right-3 z-20">
                          <span className="bg-white/90 text-brand-red text-[10px] font-black px-3 py-1 rounded-full shadow-md">
                            ${product.precio}
                          </span>
                        </div>
                      </div>
                      <div className="p-4">
                        <h4 className="text-sm font-black text-black">{product.nombre}</h4>
                        <p className="text-[11px] text-gray-500 font-semibold mt-0.5 leading-tight">
                          {product.descripcion ?? "Sin descripción"}
                        </p>
                        {product.gramaje && (
                          <p className="text-[10px] text-gray-500 font-semibold mt-1">
                            {product.gramaje}
                          </p>
                        )}
                        <div className="mt-3">
                          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${colors.badge}`}>
                            {categoryName}
                          </span>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </motion.div>

      {/* Detail modal */}
      <AnimatePresence>
        {selectedProduct && !showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => setSelectedProduct(null)}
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
                <div className="relative aspect-[4/5] max-h-[45vh] w-full overflow-hidden bg-gray-900">
                  {selectedProduct.multimedia.length > 0 ? (
                    <>
                      <motion.img
                        key={carouselIndex}
                        src={selectedProduct.multimedia[carouselIndex].urlRecurso}
                        alt={selectedProduct.multimedia[carouselIndex].altText ?? ""}
                        className="w-full h-full object-cover"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.4 }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                      {selectedProduct.multimedia.length > 1 && (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setCarouselIndex((prev) => (prev === 0 ? selectedProduct.multimedia.length - 1 : prev - 1));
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
                              setCarouselIndex((prev) => (prev === selectedProduct.multimedia.length - 1 ? 0 : prev + 1));
                            }}
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-gray-700 hover:bg-white transition-all shadow-lg z-10"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                            </svg>
                          </button>
                          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                            {selectedProduct.multimedia.map((_, i) => (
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
                        <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.41a2.25 2.25 0 013.182 0l2.909 2.91m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                      </svg>
                    </div>
                  )}
                  <button
                    onClick={() => setSelectedProduct(null)}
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
                          {selectedProduct.nombre}
                        </h3>
                        <div className="w-8 h-0.5 bg-brand-red rounded-full mt-2" />
                      </div>
                      <span className="shrink-0 bg-gradient-to-br from-brand-red to-brand-dark-red text-white text-sm font-black px-4 py-1.5 rounded-xl shadow-lg shadow-brand-red/20">
                        ${selectedProduct.precio}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-[11px]">
                      <div className="bg-gray-50 rounded-xl p-3">
                        <p className="text-gray-500 font-bold uppercase tracking-wider mb-0.5">Categoría</p>
                        <p className="font-black text-black">{selectedProduct.nombreCategoria}</p>
                      </div>
                      {selectedProduct.gramaje && (
                        <div className="bg-gray-50 rounded-xl p-3">
                          <p className="text-gray-500 font-bold uppercase tracking-wider mb-0.5">Gramaje</p>
                          <p className="font-black text-black">{selectedProduct.gramaje}</p>
                        </div>
                      )}
                      {selectedProduct.vigenciaHasta && (
                        <div className="bg-gray-50 rounded-xl p-3">
                          <p className="text-gray-500 font-bold uppercase tracking-wider mb-0.5">Vigencia</p>
                          <p className="font-black text-black">{selectedProduct.vigenciaHasta}</p>
                        </div>
                      )}
                    </div>

                    {selectedProduct.descripcion && (
                      <p className="text-xs text-gray-600 font-semibold leading-relaxed">
                        {selectedProduct.descripcion}
                      </p>
                    )}

                    <div className="flex gap-3 pt-1">
                      <button
                        onClick={() => openEdit(selectedProduct)}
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
        {showDeleteConfirm && selectedProduct && (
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
                  ¿Eliminar producto?
                </h3>
                <p className="text-sm text-gray-500 font-semibold mb-6">
                  Esto eliminará <span className="font-black text-black">{selectedProduct.nombre}</span> permanentemente.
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
