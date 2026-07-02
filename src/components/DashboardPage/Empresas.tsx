import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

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
              <button onClick={onClose} className="text-gray-400 hover:text-black transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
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
          <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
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
          <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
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

  const [submitting, setSubmitting] = useState(false);
  const [successModal, setSuccessModal] = useState({ open: false, message: "" });
  const [errorModal, setErrorModal] = useState({ open: false, message: "" });
  const [confirmDelete, setConfirmDelete] = useState<{ type: "empresa" | "sucursal"; id: number } | null>(null);

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const fetchEmpresas = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/empresas", {
        headers: { Authorization: `Bearer ${token}` },
      });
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
    setSucursalModal(true);
  };

  const handleEmpresaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const token = localStorage.getItem("token");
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
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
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

  const handleSucursalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const url = sucursalMode === "edit" ? `/api/sucursales/${editSucursalId}` : "/api/sucursales";
      const method = sucursalMode === "edit" ? "PATCH" : "POST";
      const body: Record<string, unknown> = {
        idEmpresa: sucursalEmpresaId,
        nombre: sNombre.trim(),
        whatsapp: sWhatsapp.trim(),
        calle: sCalle.trim(),
        colonia: sColonia.trim(),
        codigoPostal: sCp.trim(),
      };
      if (sUrlMaps.trim()) body.urlMaps = sUrlMaps.trim();
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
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
      const token = localStorage.getItem("token");
      const url = type === "empresa" ? `/api/empresas/${id}` : `/api/sucursales/${id}`;
      const res = await fetch(url, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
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
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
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
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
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
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                  </svg>
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setConfirmDelete({ type: "empresa", id: empresa.idEmpresa }); }}
                  className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                  </svg>
                </button>
                <svg className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${expandedId === empresa.idEmpresa ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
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
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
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
                        <div key={s.idSucursal} className="flex items-center justify-between bg-white rounded-xl px-4 py-3 border border-gray-200">
                          <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full ${s.estaActiva ? "bg-green-500" : "bg-gray-300"}`} />
                            <div>
                              <p className="text-sm font-bold text-black">{s.nombre}</p>
                              <p className="text-xs text-gray-500 font-semibold">{s.whatsapp}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEditSucursal(s)}
                              className="p-1.5 text-gray-400 hover:text-black transition-colors"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                              </svg>
                            </button>
                            <button
                              onClick={() => setConfirmDelete({ type: "sucursal", id: s.idSucursal })}
                              className="p-1.5 text-gray-400 hover:text-red-600 transition-colors"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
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
                <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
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
