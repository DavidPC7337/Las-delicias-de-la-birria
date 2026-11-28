import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { roleLabel } from "../../lib/roleLabels";
import PasswordInput from "../PasswordInput";

type StaffUser = {
  id: number;
  nombre: string;
  correo: string;
  rol: string;
  estaActivo: boolean;
  debeCambiarContrasena?: boolean;
};

const ROLES = ["Administrador", "Mesero", "Cocinero Comida", "Cocinero Bebidas"] as const;

type Props = { onNavigateResumen?: () => void };

export default function Personal({ onNavigateResumen }: Props) {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<StaffUser | null>(null);
  const [selectedUser, setSelectedUser] = useState<StaffUser | null>(null);
  const [confirmUser, setConfirmUser] = useState<StaffUser | null>(null);
  const [updating, setUpdating] = useState(false);
  const [formData, setFormData] = useState({
    nombre: "",
    correo: "",
    password: "",
    rol: "Mesero" as string,
    estaActivo: true,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [resetUser, setResetUser] = useState<StaffUser | null>(null);
  const [resetDone, setResetDone] = useState(false);
  const [resetData, setResetData] = useState({ passwordNueva: "", confirmPassword: "" });
  const [resetErrors, setResetErrors] = useState<Record<string, string>>({});
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/users", { credentials: "include" });
      const json = await res.json();
      if (json.success) setUsers(json.data);
    } catch {
      console.error("Error al obtener personal");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ nombre: "", correo: "", password: "", rol: "Mesero", estaActivo: true });
    setFormErrors({});
  };

  const openCreate = () => {
    resetForm();
    setEditingUser(null);
    setShowForm(true);
  };

  const openEdit = (user: StaffUser) => {
    setFormData({ nombre: user.nombre, correo: user.correo, password: "", rol: user.rol, estaActivo: user.estaActivo });
    setFormErrors({});
    setEditingUser(user);
    setShowForm(true);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.nombre.trim() || formData.nombre.trim().length < 3)
      errors.nombre = "El nombre debe contener mínimo 3 caracteres";
    else if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9\s]+$/.test(formData.nombre.trim()))
      errors.nombre = "Solo se permiten letras, números y espacios";
    if (!formData.correo.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.correo))
      errors.correo = "Correo inválido";
    if (!editingUser) {
      if (!formData.password || formData.password.length < 4)
        errors.password = "La contraseña debe contener mínimo 4 caracteres";
      else if (formData.password.length > 20)
        errors.password = "La contraseña debe contener máximo 20 caracteres";
      else if (!/[A-Z]/.test(formData.password))
        errors.password = "La contraseña debe contener una mayúscula";
      else if (!/[a-z]/.test(formData.password))
        errors.password = "La contraseña debe contener una minúscula";
      else if (!/[0-9]/.test(formData.password))
        errors.password = "La contraseña debe contener un número";
      else if (!/[!@#$%^&*(),.?":{}|<>]/.test(formData.password))
        errors.password = "La contraseña debe contener un carácter especial";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const applyServerError = (json: Record<string, unknown>) => {
    const err = typeof json.error === "string" ? json.error : "";
    if (err === "EMAIL_EXISTS") {
      setFormErrors({ general: "El correo ya está registrado", correo: "Este correo ya está en uso" });
      return;
    }
    const issues = Array.isArray(json.details) ? json.details : [];
    const fieldErrors: Record<string, string> = {};
    let firstMessage = "";
    for (const issue of issues) {
      const msg = (issue as { message?: unknown }).message;
      const path = (issue as { path?: unknown }).path;
      const field = Array.isArray(path) && typeof path[0] === "string" ? path[0] : "";
      if (typeof msg === "string" && field) fieldErrors[field] = msg;
      if (typeof msg === "string" && !firstMessage) firstMessage = msg;
    }
    if (firstMessage) {
      setFormErrors({ ...fieldErrors, general: `Datos inválidos: ${firstMessage}` });
    } else {
      setFormErrors({ general: err === "VALIDATION_ERROR" ? "Datos inválidos" : err || "Error al guardar" });
    }
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    setSaving(true);
    try {
      if (editingUser) {
        const body: Record<string, unknown> = {
          nombre: formData.nombre.trim(),
          correo: formData.correo.trim().toLowerCase(),
          rol: formData.rol,
          estaActivo: formData.estaActivo,
        };
        const res = await fetch(`/api/users/${editingUser.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(body),
        });
        const json = await res.json();
        if (json.success) {
          setUsers((prev) => prev.map((u) => (u.id === editingUser.id ? json.data : u)));
          setShowForm(false);
        } else {
          applyServerError(json);
        }
      } else {
        const res = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            nombre: formData.nombre.trim(),
            correo: formData.correo.trim().toLowerCase(),
            password: formData.password,
            rol: formData.rol,
            estaActivo: formData.estaActivo,
          }),
        });
        const json = await res.json();
        if (json.success) {
          setUsers((prev) => [...prev, json.data]);
          setShowForm(false);
        } else {
          applyServerError(json);
        }
      }
    } catch {
      setFormErrors({ general: "Error al guardar" });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (user: StaffUser) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ estaActivo: !user.estaActivo }),
      });
      const json = await res.json();
      if (json.success) {
        setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, estaActivo: !u.estaActivo } : u)));
      }
    } catch {
      console.error("Error al actualizar estado");
    } finally {
      setUpdating(false);
      setConfirmUser(null);
    }
  };

  const filtered = users.filter((u) =>
    u.nombre.toLowerCase().includes(search.toLowerCase()),
  );

  const openReset = (user: StaffUser) => {
    setResetUser(user);
    setResetDone(false);
    setResetData({ passwordNueva: "", confirmPassword: "" });
    setResetErrors({});
    setSearch("");
  };

  const closeReset = () => {
    if (resetting) return;
    setResetUser(null);
    setResetDone(false);
    setResetData({ passwordNueva: "", confirmPassword: "" });
    setResetErrors({});
  };

  const closeResetSuccess = () => {
    setResetDone(false);
    setResetData({ passwordNueva: "", confirmPassword: "" });
    setResetErrors({});
    fetchUsers();
    onNavigateResumen?.();
  };

  const validateReset = () => {
    const errors: Record<string, string> = {};
    if (!resetData.passwordNueva || resetData.passwordNueva.length < 4)
      errors.passwordNueva = "Mínimo 4 caracteres";
    else if (resetData.passwordNueva.length > 20)
      errors.passwordNueva = "Máximo 20 caracteres";
    else if (!/[A-Z]/.test(resetData.passwordNueva))
      errors.passwordNueva = "Debe contener una mayúscula";
    else if (!/[a-z]/.test(resetData.passwordNueva))
      errors.passwordNueva = "Debe contener una minúscula";
    else if (!/[0-9]/.test(resetData.passwordNueva))
      errors.passwordNueva = "Debe contener un número";
    else if (!/[!@#$%^&*(),.?":{}|<>]/.test(resetData.passwordNueva))
      errors.passwordNueva = "Debe contener un carácter especial";
    if (!resetData.confirmPassword)
      errors.confirmPassword = "Confirma la nueva contraseña";
    else if (resetData.confirmPassword !== resetData.passwordNueva)
      errors.confirmPassword = "Las contraseñas no coinciden";
    return errors;
  };

  const handleResetPassword = async () => {
    if (!resetUser) return;
    const errors = validateReset();
    if (Object.keys(errors).length > 0) {
      setResetErrors(errors);
      return;
    }
    setResetting(true);
    setResetErrors({});
    try {
      const res = await fetch(`/api/users/${resetUser.id}/password/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(resetData),
      });
      const json = await res.json();
      if (!json.success) {
        setResetErrors({ general: "No se pudo restablecer la contraseña" });
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === resetUser.id ? { ...u, debeCambiarContrasena: true } : u)),
      );
      setResetUser(null);
      setResetDone(true);
    } catch {
      setResetErrors({ general: "Error de conexión con el servidor" });
    } finally {
      setResetting(false);
    }
  };

  const rolBadge = (rol: string) => {
    const styles: Record<string, string> = {
      Administrador: "bg-red-100 text-red-700",
      Mesero: "bg-blue-100 text-blue-700",
      "Cocinero Comida": "bg-amber-100 text-amber-700",
      "Cocinero Bebidas": "bg-cyan-100 text-cyan-700",
    };
    return styles[rol] ?? "bg-gray-100 text-gray-700";
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 overflow-hidden"
    >
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <p className="text-sm text-gray-500 font-semibold">
          Total de personal:{" "}
          <span className="text-black font-black">{users.length}</span>
        </p>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
              fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input
              type="text" placeholder="Buscar personal..." name="buscarPersonal" autoComplete="off"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all"
            />
          </div>
          <button
            onClick={openCreate}
            className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-brand-red text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-red-700 transition-all shadow-lg shadow-brand-red/20"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Nuevo
          </button>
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
              Cargando personal...
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-sm font-semibold text-gray-400">
            No se encontraron usuarios
          </div>
        ) : (
          filtered.map((user) => (
            <button
              key={user.id}
              onClick={() => setSelectedUser(user)}
              className="relative w-full flex items-center gap-3 p-4 bg-white rounded-2xl shadow-sm border border-gray-200/60 text-left hover:shadow-md hover:border-brand-red/20 transition-all active:scale-[0.99]"
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-red/10 to-brand-orange/10 flex items-center justify-center shrink-0">
                <span className="text-sm font-black text-brand-red">
                  {user.nombre.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black text-black truncate">{user.nombre}</p>
                <p className="text-[11px] text-gray-500 font-semibold truncate">{user.correo}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${rolBadge(user.rol)}`}>
                  {roleLabel(user.rol)}
                </span>
                {user.debeCambiarContrasena && (
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                    Cambio pendiente
                  </span>
                )}
                <span className={`w-2 h-2 rounded-full shrink-0 ${user.estaActivo ? "bg-green-500" : "bg-red-500"}`} />
              </div>
              <svg className="w-5 h-5 text-gray-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          ))
        )}
      </div>

      {/* Modal detalle */}
      <AnimatePresence>
        {selectedUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => setSelectedUser(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              transition={{ type: "spring", duration: 0.5 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-gray-200/60 overflow-hidden"
            >
              <div className="p-5 sm:p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-red to-brand-dark-red flex items-center justify-center text-white font-black text-xl shadow-lg shrink-0">
                      {selectedUser.nombre.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xl font-black text-black truncate">{selectedUser.nombre}</h3>
                      <span className={`inline-flex items-center gap-1.5 mt-1 px-3 py-0.5 text-[9px] font-black uppercase tracking-wider rounded-full ${rolBadge(selectedUser.rol)}`}>
                        {roleLabel(selectedUser.rol)}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedUser(null)}
                    className="w-8 h-8 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-all shrink-0"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="space-y-3">
                  <div className="p-4 bg-gray-50 rounded-2xl">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Correo Electrónico</p>
                    <p className="text-sm font-bold text-black break-all">{selectedUser.correo}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-2xl">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Estado</p>
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-full ${selectedUser.estaActivo ? "text-green-700 bg-green-100" : "text-red-700 bg-red-100"}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${selectedUser.estaActivo ? "bg-green-600" : "bg-red-600"}`} />
                      {selectedUser.estaActivo ? "Activo" : "Inactivo"}
                    </span>
                  </div>
                </div>

                <div className="mt-6">
                  <button
                    onClick={() => { setSelectedUser(null); openReset(selectedUser); }}
                    className="w-full flex items-center justify-center gap-2 py-3 mb-3 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-black uppercase tracking-wider rounded-xl transition-all"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                    </svg>
                    Restablecer contraseña
                  </button>
                  <div className="flex gap-3">
                    <button
                      onClick={() => { setSelectedUser(null); openEdit(selectedUser); }}
                      className="flex-1 py-3 bg-gradient-to-r from-brand-red to-brand-dark-red text-white text-xs font-black uppercase tracking-wider rounded-xl hover:shadow-lg hover:shadow-brand-red/20 transition-all"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => { setSelectedUser(null); setConfirmUser(selectedUser); }}
                      className={`flex-1 py-3 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all ${
                        selectedUser.estaActivo
                          ? "bg-gray-800 hover:bg-gray-900"
                          : "bg-green-600 hover:bg-green-700"
                      }`}
                    >
                      {selectedUser.estaActivo ? "Desactivar" : "Activar"}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal crear/editar */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => !saving && setShowForm(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              transition={{ type: "spring", duration: 0.5 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full sm:max-w-lg max-h-[90vh] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-gray-200/60 overflow-hidden flex flex-col"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-brand-red/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-orange/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

              <div className="relative px-5 sm:px-8 pt-6 sm:pt-8 pb-6 overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-black text-black">
                    {editingUser ? "Editar Personal" : "Nuevo Personal"}
                  </h3>
                  <button
                    onClick={() => setShowForm(false)}
                    className="w-8 h-8 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-all"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {formErrors.general && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl">
                    <p className="text-xs font-bold text-red-700">{formErrors.general}</p>
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Nombre</label>
                    <input
                      type="text"
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      className={`w-full px-4 py-2.5 bg-white border rounded-xl text-sm font-semibold text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red/30 transition-all ${formErrors.nombre ? "border-red-300 focus:border-red-400" : "border-gray-200 focus:border-brand-red"}`}
                      placeholder="Nombre completo"
                    />
                    {formErrors.nombre && <p className="mt-1 text-[10px] font-bold text-red-500">{formErrors.nombre}</p>}
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Correo Electrónico</label>
                    <input
                      type="email"
                      value={formData.correo}
                      onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
                      className={`w-full px-4 py-2.5 bg-white border rounded-xl text-sm font-semibold text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red/30 transition-all ${formErrors.correo ? "border-red-300 focus:border-red-400" : "border-gray-200 focus:border-brand-red"}`}
                      placeholder="correo@ejemplo.com"
                    />
                    {formErrors.correo && <p className="mt-1 text-[10px] font-bold text-red-500">{formErrors.correo}</p>}
                  </div>

                  {!editingUser && (
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Contraseña</label>
                      <PasswordInput
                        autoComplete="new-password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className={`w-full px-4 py-2.5 bg-white border rounded-xl text-sm font-semibold text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red/30 transition-all ${formErrors.password ? "border-red-300 focus:border-red-400" : "border-gray-200 focus:border-brand-red"}`}
                        placeholder="Mínimo 4 caracteres"
                      />
                      {formErrors.password && <p className="mt-1 text-[10px] font-bold text-red-500">{formErrors.password}</p>}
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Rol</label>
                    <select
                      value={formData.rol}
                      onChange={(e) => setFormData({ ...formData, rol: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-black focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all appearance-none"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{roleLabel(r)}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                    <div>
                      <p className="text-sm font-bold text-black">Cuenta activa</p>
                      <p className="text-[10px] text-gray-500 font-semibold">Permite el acceso al sistema</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, estaActivo: !formData.estaActivo })}
                      className={`relative w-12 h-6 rounded-full transition-colors ${formData.estaActivo ? "bg-green-500" : "bg-gray-300"}`}
                    >
                      <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${formData.estaActivo ? "translate-x-6" : "translate-x-0"}`} />
                    </button>
                  </div>
                </div>

                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => setShowForm(false)}
                    disabled={saving}
                    className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-black uppercase tracking-wider rounded-xl transition-all disabled:opacity-50"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex-1 py-3 bg-gradient-to-r from-brand-red to-brand-dark-red text-white text-xs font-black uppercase tracking-wider rounded-xl hover:shadow-lg hover:shadow-brand-red/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {saving ? (
                      <>
                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Guardando...
                      </>
                    ) : (
                      editingUser ? "Guardar Cambios" : "Crear Usuario"
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal confirmación cambio de estado */}
      <AnimatePresence>
        {confirmUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => !updating && setConfirmUser(null)}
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
                  confirmUser.estaActivo ? "bg-red-100" : "bg-green-100"
                }`}>
                  {confirmUser.estaActivo ? (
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
                  {confirmUser.estaActivo ? "Desactivar usuario" : "Activar usuario"}
                </h3>

                <p className="text-sm text-gray-500 font-semibold mb-6">
                  {confirmUser.estaActivo
                    ? `¿Estás seguro de que quieres desactivar a "${confirmUser.nombre}"?`
                    : `¿Estás seguro de que quieres activar a "${confirmUser.nombre}"?`}
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={() => setConfirmUser(null)}
                    disabled={updating}
                    className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-black uppercase tracking-wider rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={() => handleToggleStatus(confirmUser)}
                    disabled={updating}
                    className={`flex-1 py-3 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
                      confirmUser.estaActivo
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
                      confirmUser.estaActivo ? "Desactivar" : "Activar"
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal restablecer contraseña */}
      <AnimatePresence>
        {resetUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/40 backdrop-blur-sm"
            onClick={closeReset}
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

              <div className="relative px-5 sm:px-8 pt-6 sm:pt-8 pb-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-black text-black">Restablecer contraseña</h3>
                    <p className="text-xs text-gray-500 font-semibold mt-1">
                      {resetUser.nombre} deberá cambiarla en su próximo inicio de sesión
                    </p>
                  </div>
                  <button
                    onClick={closeReset}
                    className="w-8 h-8 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-all shrink-0"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {resetErrors.general && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl">
                    <p className="text-xs font-bold text-red-700">{resetErrors.general}</p>
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Nueva contraseña</label>
                    <PasswordInput
                      autoComplete="new-password"
                      value={resetData.passwordNueva}
                      onChange={(e) => setResetData({ ...resetData, passwordNueva: e.target.value })}
                      className={`w-full px-4 py-2.5 bg-white border rounded-xl text-sm font-semibold text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red/30 transition-all ${resetErrors.passwordNueva ? "border-red-300 focus:border-red-400" : "border-gray-200 focus:border-brand-red"}`}
                      placeholder="Mínimo 4 caracteres"
                    />
                    {resetErrors.passwordNueva && <p className="mt-1 text-[10px] font-bold text-red-500">{resetErrors.passwordNueva}</p>}
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Confirmar nueva contraseña</label>
                    <PasswordInput
                      autoComplete="new-password"
                      value={resetData.confirmPassword}
                      onChange={(e) => setResetData({ ...resetData, confirmPassword: e.target.value })}
                      className={`w-full px-4 py-2.5 bg-white border rounded-xl text-sm font-semibold text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red/30 transition-all ${resetErrors.confirmPassword ? "border-red-300 focus:border-red-400" : "border-gray-200 focus:border-brand-red"}`}
                      placeholder="Repite la nueva contraseña"
                    />
                    {resetErrors.confirmPassword && <p className="mt-1 text-[10px] font-bold text-red-500">{resetErrors.confirmPassword}</p>}
                  </div>
                </div>

                <div className="mt-6 flex gap-3">
                  <button
                    onClick={closeReset}
                    disabled={resetting}
                    className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-black uppercase tracking-wider rounded-xl transition-all disabled:opacity-50"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleResetPassword}
                    disabled={resetting}
                    className="flex-1 py-3 bg-gradient-to-r from-brand-red to-brand-dark-red text-white text-xs font-black uppercase tracking-wider rounded-xl hover:shadow-lg hover:shadow-brand-red/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {resetting ? (
                      <>
                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Restableciendo...
                      </>
                    ) : (
                      "Restablecer"
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal éxito restablecer contraseña */}
      <AnimatePresence>
        {resetDone && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/40 backdrop-blur-sm"
            onClick={closeResetSuccess}
          >
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              transition={{ type: "spring", duration: 0.5 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full sm:max-w-sm bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-gray-200/60 overflow-hidden"
            >
              <div className="relative px-6 sm:px-8 pt-8 pb-8 text-center">
                <div className="mx-auto w-16 h-16 rounded-2xl bg-green-100 flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-black text-black mb-2">Contraseña restablecida</h3>
                <p className="text-sm text-gray-500 font-semibold mb-6">
                  El usuario deberá cambiarla en su próximo inicio de sesión.
                </p>
                <button
                  onClick={closeResetSuccess}
                  className="w-full py-3 bg-gradient-to-r from-brand-red to-brand-dark-red text-white text-xs font-black uppercase tracking-wider rounded-xl hover:shadow-lg hover:shadow-brand-red/20 transition-all"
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