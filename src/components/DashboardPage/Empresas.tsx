import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

type SucursalMultimedia = {
  idSucursalMultimedia: number;
  idSucursal: number;
  urlRecurso: string;
  altText: string | null;
  esPrincipal: boolean;
};

type Sucursal = {
  idSucursal: number;
  idEmpresa: number;
  nombre: string;
  whatsapp: string;
  calle: string;
  numeroExterior: string;
  numeroInterior: string | null;
  colonia: string;
  codigoPostal: string;
  urlMaps: string | null;
  estaActiva: boolean;
  tiempoPreparacionMin: number;
  minutosPorPedidoEnCola: number;
  multimedia?: SucursalMultimedia[];
};

type Empresa = {
  idEmpresa: number;
  nombreComercial: string;
  razonSocial: string | null;
  rfc: string | null;
  whatsapp: string;
  calle: string;
  numeroExterior: string;
  numeroInterior: string | null;
  colonia: string;
  codigoPostal: string;
  urlMaps: string | null;
  sucursales: Sucursal[];
};

type ModalMode = "create" | "edit";

function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-black text-black uppercase tracking-tight">{title}</h3>
              <button onClick={onClose} className="text-gray-400 hover:text-black transition-colors" aria-label="Cerrar">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SuccessModal({ open, message, onClose }: { open: boolean; message: string; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl p-8 w-full max-w-sm text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        </div>
        <p className="text-lg font-bold text-black mb-6">{message}</p>
        <button onClick={onClose} className="px-6 py-2.5 bg-brand-red text-white rounded-xl font-bold text-sm uppercase tracking-wider hover:bg-red-700 transition-colors">
          Cerrar
        </button>
      </div>
    </div>
  );
}

function ErrorModal({ open, message, onClose }: { open: boolean; message: string; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl p-8 w-full max-w-sm text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        <p className="text-base font-bold text-black mb-6">{message}</p>
        <button onClick={onClose} className="px-6 py-2.5 bg-brand-red text-white rounded-xl font-bold text-sm uppercase tracking-wider hover:bg-red-700 transition-colors">
          Intentar de nuevo
        </button>
      </div>
    </div>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  placeholder?: string;
  maxLength?: number;
  type?: string;
};

function Field({ label, value, onChange, required, placeholder, maxLength, type }: FieldProps) {
  return (
    <div>
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
        {label} {required && <span className="text-brand-red">*</span>}
      </label>
      <input
        type={type ?? "text"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all"
      />
    </div>
  );
}

export default function Empresas() {
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const [empresaModal, setEmpresaModal] = useState(false);
  const [empresaMode, setEmpresaMode] = useState<ModalMode>("create");
  const [editEmpresaId, setEditEmpresaId] = useState<number | null>(null);
  const [eNombre, setENombre] = useState("");
  const [eRazon, setERazon] = useState("");
  const [eRfc, setERfc] = useState("");
  const [eWhatsapp, setEWhatsapp] = useState("");

  const [sucursalModal, setSucursalModal] = useState(false);
  const [sucursalMode, setSucursalMode] = useState<ModalMode>("create");
  const [editSucursalId, setEditSucursalId] = useState<number | null>(null);
  const [sucursalEmpresaId, setSucursalEmpresaId] = useState<number>(0);
  const [sNombre, setSNombre] = useState("");
  const [sWhatsapp, setSWhatsapp] = useState("");
  const [sCalle, setSCalle] = useState("");
  const [sColonia, setSColonia] = useState("");
  const [sCp, setSCp] = useState("");
  const [sUrlMaps, setSUrlMaps] = useState("");
  const [sTiempoPrep, setSTiempoPrep] = useState("25");
  const [sMinPorPedido, setSMinPorPedido] = useState("5");

  const [submitting, setSubmitting] = useState(false);
  const [successModal, setSuccessModal] = useState({ open: false, message: "" });
  const [errorModal, setErrorModal] = useState({ open: false, message: "" });
  const [confirmDelete, setConfirmDelete] = useState<{ type: "empresa" | "sucursal"; id: number } | null>(null);

  const [imagenFiles, setImagenFiles] = useState<File[]>([]);
  const [existingMultimedia, setExistingMultimedia] = useState<SucursalMultimedia[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedSucursal, setSelectedSucursal] = useState<Sucursal | null>(null);
  const [sucursalCarouselIndex, setSucursalCarouselIndex] = useState(0);

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const fetchEmpresas = async () => {
    try {
      const res = await fetch("/api/empresas", { credentials: "include" });
      const json = await res.json();
      if (json.success) setEmpresas(json.data);
    } catch {
      console.error("Error al cargar empresas");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEmpresas(); }, []);

  const openCreateEmpresa = () => {
    setEmpresaMode("create");
    setEditEmpresaId(null);
    setENombre("");
    setERazon("");
    setERfc("");
    setEWhatsapp("");
    setEmpresaModal(true);
  };

  const openEditEmpresa = (e: Empresa) => {
    setEmpresaMode("edit");
    setEditEmpresaId(e.idEmpresa);
    setENombre(e.nombreComercial);
    setERazon(e.razonSocial ?? "");
    setERfc(e.rfc ?? "");
    setEWhatsapp(e.whatsapp);
    setEmpresaModal(true);
  };

  const openCreateSucursal = (idEmpresa: number) => {
    setSucursalMode("create");
    setSucursalEmpresaId(idEmpresa);
    setEditSucursalId(null);
    setSNombre("");
    setSWhatsapp("");
    setSCalle("");
    setSColonia("");
    setSCp("");
    setSUrlMaps("");
    setSTiempoPrep("25");
    setSMinPorPedido("5");
    setImagenFiles([]);
    setExistingMultimedia([]);
    setSucursalModal(true);
  };

  const openEditSucursal = (s: Sucursal) => {
    setSucursalMode("edit");
    setSucursalEmpresaId(s.idEmpresa);
    setEditSucursalId(s.idSucursal);
    setSNombre(s.nombre);
    setSWhatsapp(s.whatsapp);
    setSCalle(s.calle);
    setSColonia(s.colonia);
    setSCp(s.codigoPostal);
    setSUrlMaps(s.urlMaps ?? "");
    setSTiempoPrep(String(s.tiempoPreparacionMin ?? 25));
    setSMinPorPedido(String(s.minutosPorPedidoEnCola ?? 5));
    setImagenFiles([]);
    setExistingMultimedia(s.multimedia ?? []);
    setSucursalModal(true);
  };

  const handleEmpresaSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const url = empresaMode === "edit" ? `/api/empresas/${editEmpresaId}` : "/api/empresas";
      const method = empresaMode === "edit" ? "PATCH" : "POST";
      const body: Record<string, unknown> = {
        nombreComercial: eNombre.trim(),
        whatsapp: eWhatsapp.trim(),
      };
      if (eRazon.trim()) body.razonSocial = eRazon.trim();
      if (eRfc.trim()) body.rfc = eRfc.trim();
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        const detail = json.details?.[0]?.message ? `: ${json.details[0].message}` : "";
        setErrorModal({ open: true, message: (json.error || "Error al guardar") + detail });
        return;
      }
      setSuccessModal({ open: true, message: empresaMode === "edit" ? "Empresa actualizada" : "Empresa creada" });
      setEmpresaModal(false);
      fetchEmpresas();
    } catch {
      setErrorModal({ open: true, message: "Error de conexión" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSucursalSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      let multimedia: { urlRecurso: string; nombre: string; tipoArchivo: string; esPrincipal: boolean }[] | undefined;

      if (imagenFiles.length > 0) {
        multimedia = [];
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
            setErrorModal({ open: true, message: "Error al subir imagen" });
            return;
          }
          multimedia.push({ urlRecurso: uploadJson.data.url, nombre: file.name, tipoArchivo: "Imagen", esPrincipal: false });
        }
        if (multimedia.length > 0) multimedia[0].esPrincipal = true;
      } else if (sucursalMode === "edit") {
        multimedia = undefined;
      }

      const url = sucursalMode === "edit" ? `/api/sucursales/${editSucursalId}` : "/api/sucursales";
      const method = sucursalMode === "edit" ? "PATCH" : "POST";
      const body: Record<string, unknown> = {
        idEmpresa: sucursalEmpresaId,
        nombre: sNombre.trim(),
        whatsapp: sWhatsapp.trim(),
        calle: sCalle.trim(),
        colonia: sColonia.trim(),
        codigoPostal: sCp.trim(),
        // Vacío se manda como null (no 0) para que Zod lo rechace con su mensaje.
        tiempoPreparacionMin: sTiempoPrep.trim() === "" ? null : Number(sTiempoPrep),
        minutosPorPedidoEnCola: sMinPorPedido.trim() === "" ? null : Number(sMinPorPedido),
      };
      if (sUrlMaps.trim()) body.urlMaps = sUrlMaps.trim();
      if (multimedia !== undefined) body.multimedia = multimedia;
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        const detail = json.details?.[0]?.message ? `: ${json.details[0].message}` : "";
        setErrorModal({ open: true, message: (json.error || "Error al guardar") + detail });
        return;
      }
      setSuccessModal({ open: true, message: sucursalMode === "edit" ? "Sucursal actualizada" : "Sucursal creada" });
      setSucursalModal(false);
      fetchEmpresas();
    } catch {
      setErrorModal({ open: true, message: "Error de conexión" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    const { type, id } = confirmDelete;
    setSubmitting(true);
    try {
      const url = type === "empresa" ? `/api/empresas/${id}` : `/api/sucursales/${id}`;
      const res = await fetch(url, {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorModal({ open: true, message: json.error || "Error al eliminar" });
        return;
      }
      setSuccessModal({ open: true, message: type === "empresa" ? "Empresa eliminada" : "Sucursal eliminada" });
      setConfirmDelete(null);
      setExpandedId(null);
      fetchEmpresas();
    } catch {
      setErrorModal({ open: true, message: "Error de conexión" });
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = empresas.filter((e) =>
    e.nombreComercial.toLowerCase().includes(search.toLowerCase()),
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-brand-red border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <p className="text-sm text-gray-500 font-semibold">
          Total de empresas: <span className="text-black font-black">{empresas.length}</span>
        </p>
        <div className="flex gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input
              type="text" placeholder="Buscar empresa..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all"
            />
          </div>
          <button
            onClick={openCreateEmpresa}
            className="px-4 py-2.5 bg-brand-red text-white rounded-xl font-bold text-sm uppercase tracking-wider hover:bg-red-700 transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Nueva
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="text-center py-20">
            <p className="text-gray-400 font-semibold">No hay empresas registradas</p>
          </div>
        )}
        {filtered.map((empresa) => (
          <div key={empresa.idEmpresa} className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <button
              onClick={() => toggleExpand(empresa.idEmpresa)}
              className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-brand-red/10 flex items-center justify-center">
                  <span className="text-brand-red font-black text-sm uppercase">
                    {empresa.nombreComercial.charAt(0)}
                  </span>
                </div>
                <div className="text-left">
                  <p className="font-bold text-black">{empresa.nombreComercial}</p>
                  <p className="text-xs text-gray-500 font-semibold">
                    {empresa.sucursales?.length ?? 0} sucursal(es)
                    {empresa.rfc && ` · RFC: ${empresa.rfc}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => { e.stopPropagation(); openEditEmpresa(empresa); }}
                  className="p-2 text-gray-400 hover:text-black transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                  </svg>
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setConfirmDelete({ type: "empresa", id: empresa.idEmpresa }); }}
                  className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                  </svg>
                </button>
                <svg className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${expandedId === empresa.idEmpresa ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </div>
            </button>

            <AnimatePresence>
              {expandedId === empresa.idEmpresa && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-t border-gray-100"
                >
                  <div className="px-6 py-4 bg-gray-50/50">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Sucursales</h4>
                      <button
                        onClick={() => openCreateSucursal(empresa.idEmpresa)}
                        className="text-xs font-bold text-brand-red uppercase tracking-wider hover:text-red-700 transition-colors flex items-center gap-1"
                      >
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                        Agregar
                      </button>
                    </div>
                    {empresa.sucursales?.length === 0 && (
                      <p className="text-sm text-gray-400 font-semibold py-4 text-center">
                        Sin sucursales registradas
                      </p>
                    )}
                    <div className="space-y-2">
                      {empresa.sucursales?.map((s) => (
                        <div
                          key={s.idSucursal}
                          onClick={() => { setSelectedSucursal(s); setSucursalCarouselIndex(0); }}
                          className="flex items-center justify-between bg-white rounded-xl px-4 py-3 border border-gray-200 cursor-pointer hover:border-brand-red/30 hover:shadow-md transition-all"
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full shrink-0 ${s.estaActiva ? "bg-green-500" : "bg-gray-300"}`} />
                            {(s.multimedia?.length ?? 0) > 0 && (
                              <img
                                src={s.multimedia?.find((m) => m.esPrincipal)?.urlRecurso ?? s.multimedia?.[0]?.urlRecurso ?? ''}
                                alt={s.multimedia?.find((m) => m.esPrincipal)?.altText ?? s.nombre}
                                className="w-10 h-10 rounded-lg object-cover shrink-0"
                                width="40"
                                height="40"
                                loading="lazy"
                                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                              />
                            )}
                            <div>
                              <p className="text-sm font-bold text-black">{s.nombre}</p>
                              <p className="text-xs text-gray-500 font-semibold">{s.whatsapp}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={(e) => { e.stopPropagation(); openEditSucursal(s); }}
                              className="p-1.5 text-gray-400 hover:text-black transition-colors"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                              </svg>
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); setConfirmDelete({ type: "sucursal", id: s.idSucursal }); }}
                              className="p-1.5 text-gray-400 hover:text-red-600 transition-colors"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      <Modal open={empresaModal} onClose={() => setEmpresaModal(false)} title={empresaMode === "create" ? "Nueva Empresa" : "Editar Empresa"}>
        <form onSubmit={handleEmpresaSubmit} className="space-y-4">
          <Field label="Nombre comercial" value={eNombre} onChange={setENombre} required maxLength={150} />
          <Field label="Razón social" value={eRazon} onChange={setERazon} maxLength={150} />
          <Field label="RFC" value={eRfc} onChange={setERfc} maxLength={13} />
          <Field label="WhatsApp" value={eWhatsapp} onChange={setEWhatsapp} required maxLength={20} />
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setEmpresaModal(false)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50 transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-brand-red text-white rounded-xl text-sm font-bold uppercase tracking-wider hover:bg-red-700 transition-colors disabled:opacity-50">
              {submitting ? "Guardando..." : empresaMode === "create" ? "Crear" : "Guardar"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={sucursalModal} onClose={() => setSucursalModal(false)} title={sucursalMode === "create" ? "Nueva Sucursal" : "Editar Sucursal"}>
        <form onSubmit={handleSucursalSubmit} className="space-y-4">
          <Field label="Nombre" value={sNombre} onChange={setSNombre} required maxLength={100} />
          <Field label="WhatsApp" value={sWhatsapp} onChange={setSWhatsapp} required maxLength={15} />
          <Field label="Calle" value={sCalle} onChange={setSCalle} required maxLength={150} />
          <Field label="Colonia" value={sColonia} onChange={setSColonia} required maxLength={100} />
          <Field label="Código Postal" value={sCp} onChange={setSCp} required maxLength={10} />
          <Field label="URL Maps" value={sUrlMaps} onChange={setSUrlMaps} placeholder="https://maps.google.com/..." />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Tiempo de preparación (min)" type="number" value={sTiempoPrep} onChange={setSTiempoPrep} required placeholder="25" />
            <Field label="Minutos por pedido en cola" type="number" value={sMinPorPedido} onChange={setSMinPorPedido} required placeholder="5" />
          </div>
          <p className="text-xs font-semibold text-gray-500 -mt-2">
            Estimado = preparación + (pedidos recibidos o en preparación × minutos por pedido). Al cliente se le muestra un rango de 10 min.
          </p>

          <div className="space-y-1.5">
            <label className="text-[11px] font-black text-black uppercase tracking-wider">
              Imágenes {sucursalMode === "edit" && existingMultimedia.length > 0 ? `(${existingMultimedia.length} existentes)` : ""}
            </label>
            <label className="flex flex-col items-center justify-center w-full py-6 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/30 cursor-pointer hover:border-brand-red/40 hover:bg-brand-red/5 transition-all group">
              {imagenFiles.length > 0 ? (
                <div className="flex flex-col items-center gap-2">
                  <svg className="w-6 h-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke-width={1.5} stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-xs font-bold text-gray-600">{imagenFiles.length} archivo(s) seleccionado(s)</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <svg className="w-6 h-6 text-gray-500 group-hover:text-brand-red/60 transition-colors" fill="none" viewBox="0 0 24 24" stroke-width={1.5} stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.41a2.25 2.25 0 013.182 0l2.909 2.91m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                  </svg>
                  <span className="text-xs font-bold text-gray-400 group-hover:text-brand-red/60 transition-colors">
                    {sucursalMode === "create" ? "Seleccionar imágenes" : "Agregar más imágenes"}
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
                  <div key={i} className="relative group rounded-xl overflow-hidden border border-gray-200">
                    <img src={URL.createObjectURL(file)} alt={file.name} className="w-full h-20 object-cover" />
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

            {sucursalMode === "edit" && existingMultimedia.length > 0 && (
              <div className="mt-2">
                <p className="text-[10px] font-semibold text-gray-400 mb-2">Imágenes actuales (se mantendrán si no se suben nuevas):</p>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {existingMultimedia.map((mm, i) => (
                    <div key={i} className="relative rounded-xl overflow-hidden border border-gray-200">
                      <img src={mm.urlRecurso} alt={mm.altText ?? ""} className="w-full h-20 object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setSucursalModal(false)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50 transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-brand-red text-white rounded-xl text-sm font-bold uppercase tracking-wider hover:bg-red-700 transition-colors disabled:opacity-50">
              {submitting ? "Guardando..." : sucursalMode === "create" ? "Crear" : "Guardar"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Detail modal */}
      <AnimatePresence>
        {selectedSucursal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => setSelectedSucursal(null)}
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

              <div className="relative">
                <div className="relative h-52 overflow-hidden bg-gray-50">
                  {selectedSucursal.multimedia && selectedSucursal.multimedia.length > 0 ? (
                    <>
                      <AnimatePresence mode="wait">
                        <motion.img
                          key={sucursalCarouselIndex}
                          src={selectedSucursal.multimedia[sucursalCarouselIndex].urlRecurso}
                          alt={selectedSucursal.multimedia[sucursalCarouselIndex].altText ?? ""}
                          className="w-full h-full object-cover absolute"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.3 }}
                        />
                      </AnimatePresence>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                      {selectedSucursal.multimedia.length > 1 && (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSucursalCarouselIndex((prev) => (prev === 0 ? (selectedSucursal.multimedia?.length ?? 0) - 1 : prev - 1));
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
                              setSucursalCarouselIndex((prev) => (prev === (selectedSucursal.multimedia?.length ?? 0) - 1 ? 0 : prev + 1));
                            }}
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-gray-700 hover:bg-white transition-all shadow-lg z-10"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                            </svg>
                          </button>
                          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                            {selectedSucursal.multimedia.map((_, i) => (
                              <button
                                key={i}
                                onClick={(e) => { e.stopPropagation(); setSucursalCarouselIndex(i); }}
                                className={`w-2 h-2 rounded-full transition-all ${i === sucursalCarouselIndex ? "bg-white w-4" : "bg-white/50"}`}
                              />
                            ))}
                          </div>
                        </>
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <svg className="w-16 h-16 text-gray-500" fill="none" viewBox="0 0 24 24" stroke-width={1} stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
                      </svg>
                    </div>
                  )}
                  <button
                    onClick={() => setSelectedSucursal(null)}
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
                          {selectedSucursal.nombre}
                        </h3>
                        <div className="w-8 h-0.5 bg-brand-red rounded-full mt-2" />
                      </div>
                      <span className={`shrink-0 text-[11px] font-black px-3 py-1.5 rounded-xl ${
                        selectedSucursal.estaActiva
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}>
                        {selectedSucursal.estaActiva ? "Activa" : "Inactiva"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-[11px]">
                      <div className="bg-gray-50 rounded-xl p-3">
                        <p className="text-gray-400 font-bold uppercase tracking-wider mb-0.5">WhatsApp</p>
                        <p className="font-black text-black">{selectedSucursal.whatsapp}</p>
                      </div>
                      <div className="bg-gray-50 rounded-xl p-3">
                        <p className="text-gray-400 font-bold uppercase tracking-wider mb-0.5">Colonia</p>
                        <p className="font-black text-black">{selectedSucursal.colonia}</p>
                      </div>
                      <div className="bg-gray-50 rounded-xl p-3 col-span-2">
                        <p className="text-gray-400 font-bold uppercase tracking-wider mb-0.5">Dirección</p>
                        <p className="font-black text-black">{selectedSucursal.calle}</p>
                      </div>
                      {selectedSucursal.codigoPostal && (
                        <div className="bg-gray-50 rounded-xl p-3">
                          <p className="text-gray-400 font-bold uppercase tracking-wider mb-0.5">C.P.</p>
                          <p className="font-black text-black">{selectedSucursal.codigoPostal}</p>
                        </div>
                      )}
                      <div className="bg-gray-50 rounded-xl p-3">
                        <p className="text-gray-400 font-bold uppercase tracking-wider mb-0.5">Preparación</p>
                        <p className="font-black text-black">{selectedSucursal.tiempoPreparacionMin} min</p>
                      </div>
                      <div className="bg-gray-50 rounded-xl p-3">
                        <p className="text-gray-400 font-bold uppercase tracking-wider mb-0.5">Por pedido en cola</p>
                        <p className="font-black text-black">+{selectedSucursal.minutosPorPedidoEnCola} min</p>
                      </div>
                      {selectedSucursal.urlMaps && (
                        <div className="bg-gray-50 rounded-xl p-3">
                          <p className="text-gray-400 font-bold uppercase tracking-wider mb-0.5">Ubicación</p>
                          <a href={selectedSucursal.urlMaps} target="_blank" rel="noopener noreferrer" className="font-black text-brand-red hover:underline text-xs">Ver en Maps</a>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3 pt-1">
                      <button
                        onClick={() => { setSelectedSucursal(null); openEditSucursal(selectedSucursal); }}
                        className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 bg-black text-white text-[11px] font-black uppercase tracking-wider rounded-xl hover:bg-gray-800 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                        </svg>
                        Editar
                      </button>
                      <button
                        onClick={() => { setSelectedSucursal(null); setConfirmDelete({ type: "sucursal", id: selectedSucursal.idSucursal }); }}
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

      <SuccessModal
        open={successModal.open}
        message={successModal.message}
        onClose={() => setSuccessModal({ open: false, message: "" })}
      />

      <ErrorModal
        open={errorModal.open}
        message={errorModal.message}
        onClose={() => setErrorModal({ open: false, message: "" })}
      />

      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-[70] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl p-8 w-full max-w-sm text-center shadow-2xl"
            >
              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
              </div>
              <p className="text-lg font-bold text-black mb-2">¿Eliminar?</p>
              <p className="text-sm text-gray-500 mb-6">Esta acción no se puede deshacer</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmDelete(null)}
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleDelete}
                  disabled={submitting}
                  className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-bold uppercase tracking-wider hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  {submitting ? "..." : "Eliminar"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
