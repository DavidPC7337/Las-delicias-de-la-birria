import { useState, type SubmitEvent } from "react";
import PasswordInput from "./PasswordInput";

type Props = {
  accountId: number;
  accountType: "user" | "client";
  onSuccess?: () => void;
  forced?: boolean;
};

const SPECIAL_CHARS = /[!@#$%^&*(),.?":{}|<>]/;

export default function ChangePasswordForm({ accountId, accountType, onSuccess, forced = false }: Props) {
  const [passwordActual, setPasswordActual] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!forced && !passwordActual) errs.passwordActual = "Ingresa tu contraseña actual";
    if (!passwordNueva || passwordNueva.length < 4)
      errs.passwordNueva = "Mínimo 4 caracteres";
    else if (passwordNueva.length > 20)
      errs.passwordNueva = "Máximo 20 caracteres";
    else if (!/[A-Z]/.test(passwordNueva))
      errs.passwordNueva = "Debe contener una mayúscula";
    else if (!/[a-z]/.test(passwordNueva))
      errs.passwordNueva = "Debe contener una minúscula";
    else if (!/[0-9]/.test(passwordNueva))
      errs.passwordNueva = "Debe contener un número";
    else if (!SPECIAL_CHARS.test(passwordNueva))
      errs.passwordNueva = "Debe contener un carácter especial";
    if (!confirmPassword)
      errs.confirmPassword = "Confirma tu nueva contraseña";
    else if (confirmPassword !== passwordNueva)
      errs.confirmPassword = "Las contraseñas no coinciden";
    return errs;
  };

  const applyServerError = (json: Record<string, unknown>) => {
    const err = typeof json.error === "string" ? json.error : "";
    if (err === "INVALID_PASSWORD") {
      setErrors({ passwordActual: "La contraseña actual es incorrecta" });
      return;
    }
    if (err === "FORCED_CHANGE_NOT_REQUIRED") {
      setErrors({ general: "El cambio de contraseña obligatorio ya no está pendiente" });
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
    setErrors(
      firstMessage
        ? { ...fieldErrors, general: `Datos inválidos: ${firstMessage}` }
        : { general: err === "VALIDATION_ERROR" ? "Datos inválidos" : err || "Error al actualizar" },
    );
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSaving(true);
    setErrors({});
    try {
      const endpoint = forced
        ? `/api/users/${accountId}/password/forced`
        : `/api/${accountType === "user" ? "users" : "clients"}/${accountId}/password`;
      const payload = forced
        ? { passwordNueva, confirmPassword }
        : { passwordActual, passwordNueva, confirmPassword };
      const res = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!json.success) {
        applyServerError(json);
        return;
      }
      setPasswordActual("");
      setPasswordNueva("");
      setConfirmPassword("");
      onSuccess?.();
    } catch {
      setErrors({ general: "Error de conexión con el servidor" });
    } finally {
      setSaving(false);
    }
  };

  const inputClass = (field: string) =>
    `w-full px-4 py-2.5 bg-white border rounded-xl text-sm font-semibold text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red/30 transition-all ${
      errors[field] ? "border-red-300 focus:border-red-400" : "border-gray-200 focus:border-brand-red"
    }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!forced && (
        <div>
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">
            Contraseña actual
          </label>
          <PasswordInput
            value={passwordActual}
            onChange={(e) => setPasswordActual(e.target.value)}
            className={inputClass("passwordActual")}
            placeholder="Tu contraseña actual"
          />
          {errors.passwordActual && (
            <p className="mt-1 text-[10px] font-bold text-red-500">{errors.passwordActual}</p>
          )}
        </div>
      )}

      <div>
        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">
          Nueva contraseña
        </label>
        <PasswordInput
          value={passwordNueva}
          onChange={(e) => setPasswordNueva(e.target.value)}
          className={inputClass("passwordNueva")}
          placeholder="Mínimo 4 caracteres"
        />
        {errors.passwordNueva && (
          <p className="mt-1 text-[10px] font-bold text-red-500">{errors.passwordNueva}</p>
        )}
      </div>

      <div>
        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">
          Confirmar nueva contraseña
        </label>
        <PasswordInput
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className={inputClass("confirmPassword")}
          placeholder="Repite la nueva contraseña"
        />
        {errors.confirmPassword && (
          <p className="mt-1 text-[10px] font-bold text-red-500">{errors.confirmPassword}</p>
        )}
      </div>

      {errors.general && (
        <p className="text-[11px] font-bold text-red-500">{errors.general}</p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-brand-red to-brand-dark-red text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all hover:shadow-lg hover:shadow-brand-red/20 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {saving ? (
          <>
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Actualizando...
          </>
        ) : (
          "Actualizar Contraseña"
        )}
      </button>
    </form>
  );
}
