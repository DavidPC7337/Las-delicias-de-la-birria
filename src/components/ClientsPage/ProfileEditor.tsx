import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

export type EditableProfile = {
  nombreVisible: string | null;
  telefono: string;
  preferencias: string | null;
  fotoUrl: string | null;
};

// Mismos límites que valida el servidor (clientSchema.ts).
const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_PREFERENCIAS = 200;
const MAX_NOMBRE_VISIBLE = 60;

type ApiIssue = { path?: (string | number)[]; message?: string };

const firstIssue = (json: { details?: ApiIssue[]; error?: string } | null) =>
  json?.details?.[0]?.message ?? null;

// El header escucha este evento para actualizar la foto y el nombre sin recargar.
export const notifyProfileUpdated = (detail: {
  nombre: string;
  nombreVisible: string | null;
  fotoUrl: string | null;
}) => {
  window.dispatchEvent(new CustomEvent("profile-updated", { detail }));
};

const inputClass =
  "w-full px-4 py-3 text-sm font-semibold text-black bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red transition-all placeholder:text-gray-400";

const labelClass =
  "block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2";

export default function ProfileEditor({
  nombre,
  initial,
  onSaved,
  onNavigate,
}: {
  nombre: string;
  initial: EditableProfile;
  onSaved: (profile: EditableProfile) => void;
  onNavigate?: (section: string) => void;
}) {
  const [nombreVisible, setNombreVisible] = useState(initial.nombreVisible ?? "");
  const [telefono, setTelefono] = useState(initial.telefono);
  const [preferencias, setPreferencias] = useState(initial.preferencias ?? "");
  const [fotoUrl, setFotoUrl] = useState(initial.fotoUrl);

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!saved) return;
    const t = setTimeout(() => setSaved(false), 2500);
    return () => clearTimeout(t);
  }, [saved]);

  const applyProfile = (profile: EditableProfile) => {
    setFotoUrl(profile.fotoUrl);
    onSaved(profile);
    notifyProfileUpdated({
      nombre,
      nombreVisible: profile.nombreVisible,
      fotoUrl: profile.fotoUrl,
    });
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // permite volver a elegir el mismo archivo
    if (!file) return;

    setPhotoError(null);
    if (!PHOTO_TYPES.includes(file.type)) {
      setPhotoError("Solo se aceptan imágenes JPG, PNG o WEBP.");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError("La imagen no puede pesar más de 2 MB.");
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.append("foto", file);
      const res = await fetch("/api/clients/me/photo", {
        method: "POST",
        credentials: "include",
        body,
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setPhotoError(firstIssue(json) ?? "No se pudo subir la foto. Intenta de nuevo.");
        return;
      }
      applyProfile(json.data);
    } catch {
      setPhotoError("No se pudo subir la foto. Revisa tu conexión.");
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePhoto = async () => {
    setPhotoError(null);
    setUploading(true);
    try {
      const res = await fetch("/api/clients/me/photo", {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setPhotoError("No se pudo quitar la foto. Intenta de nuevo.");
        return;
      }
      applyProfile(json.data);
    } catch {
      setPhotoError("No se pudo quitar la foto. Revisa tu conexión.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (telefono.trim().length < 10) {
      setError("El teléfono debe tener al menos 10 caracteres.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/clients/me/profile", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombreVisible, telefono, preferencias }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(firstIssue(json) ?? "No se pudieron guardar los cambios.");
        return;
      }
      setNombreVisible(json.data.nombreVisible ?? "");
      setTelefono(json.data.telefono);
      setPreferencias(json.data.preferencias ?? "");
      applyProfile(json.data);
      setSaved(true);
    } catch {
      setError("No se pudieron guardar los cambios. Revisa tu conexión.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.05 }}
      className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-5 sm:p-8"
    >
      <div className="flex items-center gap-3 mb-6 sm:mb-8">
        <div className="w-10 h-10 rounded-xl bg-brand-red/10 flex items-center justify-center">
          <svg className="w-5 h-5 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={1.8} stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
          </svg>
        </div>
        <div>
          <h3 className="text-sm font-black text-black uppercase tracking-wider">
            Personaliza tu cuenta
          </h3>
          <p className="text-xs text-gray-500 font-semibold tracking-wide">
            Foto, nombre visible, teléfono y preferencias
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
        <div className="relative w-20 h-20 shrink-0 rounded-2xl overflow-hidden bg-white border border-gray-200 flex items-center justify-center">
          {fotoUrl ? (
            <img src={fotoUrl} alt="Tu foto de perfil" className="w-full h-full object-cover" width={80} height={80} />
          ) : (
            <span className="text-3xl font-black text-brand-red uppercase">
              {(nombreVisible || nombre).charAt(0)}
            </span>
          )}
          <AnimatePresence>
            {uploading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-white/80 flex items-center justify-center"
              >
                <span className="w-6 h-6 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              disabled={uploading}
              className="px-4 py-2.5 text-xs font-bold text-white uppercase tracking-wider bg-brand-red rounded-xl hover:bg-red-700 transition-all shadow-md shadow-brand-red/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {fotoUrl ? "Cambiar foto" : "Subir foto"}
            </button>
            {fotoUrl && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                disabled={uploading}
                className="px-4 py-2.5 text-xs font-bold text-gray-600 uppercase tracking-wider bg-white border border-gray-200 rounded-xl hover:bg-gray-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Quitar
              </button>
            )}
          </div>
          <p className="text-[11px] font-semibold text-gray-500">
            JPG, PNG o WEBP · máximo 2 MB. Se recorta a un cuadrado.
          </p>
          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoChange}
            className="hidden"
          />
        </div>
      </div>

      <AnimatePresence>
        {photoError && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            role="alert"
            className="mb-6 px-4 py-3 text-sm font-semibold text-brand-red bg-brand-red/5 border border-brand-red/20 rounded-xl"
          >
            {photoError}
          </motion.p>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="perfil-nombre-visible" className={labelClass}>
              Nombre visible{" "}
              <span className="normal-case font-semibold text-gray-400">(opcional)</span>
            </label>
            <input
              id="perfil-nombre-visible"
              type="text"
              value={nombreVisible}
              onChange={(e) => setNombreVisible(e.target.value)}
              maxLength={MAX_NOMBRE_VISIBLE}
              placeholder={nombre}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="perfil-telefono" className={labelClass}>
              Teléfono <span className="text-brand-red">*</span>
            </label>
            <input
              id="perfil-telefono"
              type="tel"
              inputMode="tel"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              maxLength={20}
              required
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="perfil-preferencias" className={labelClass}>
            Preferencias{" "}
            <span className="normal-case font-semibold text-gray-400">
              (alergias, "sin cebolla"…)
            </span>
          </label>
          <textarea
            id="perfil-preferencias"
            value={preferencias}
            onChange={(e) => setPreferencias(e.target.value)}
            maxLength={MAX_PREFERENCIAS}
            rows={3}
            placeholder="Ej. Alergia al cacahuate, sin cebolla"
            className={`${inputClass} resize-none`}
          />
          <p className="mt-1 text-right text-[11px] font-semibold text-gray-400">
            {preferencias.length}/{MAX_PREFERENCIAS}
          </p>
        </div>

        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              role="alert"
              className="px-4 py-3 text-sm font-semibold text-brand-red bg-brand-red/5 border border-brand-red/20 rounded-xl"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={() => onNavigate?.("direcciones")}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold text-gray-600 uppercase tracking-wider bg-gray-100 border border-gray-200 rounded-xl hover:bg-gray-200 transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
            </svg>
            Mis direcciones
          </button>
          <div className="flex items-center gap-3">
            <AnimatePresence>
              {saved && (
                <motion.span
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-xs font-bold text-green-600"
                >
                  ✓ Guardado
                </motion.span>
              )}
            </AnimatePresence>
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto px-8 py-3 text-white text-sm font-black uppercase tracking-wider rounded-xl transition-all shadow-lg bg-brand-red hover:bg-red-700 shadow-brand-red/20 disabled:bg-red-300 disabled:cursor-not-allowed"
            >
              {saving ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </div>
      </form>
    </motion.div>
  );
}
