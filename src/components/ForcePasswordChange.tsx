import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ChangePasswordForm from "./ChangePasswordForm";

export default function ForcePasswordChange() {
  const [loading, setLoading] = useState(true);
  const [mustChange, setMustChange] = useState(false);
  const [accountId, setAccountId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    const checkFlag = async () => {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        const json = await res.json();
        if (!cancelled && json.success && json.data?.debeCambiarContrasena === true) {
          setAccountId(Number(json.data.id));
          setMustChange(true);
        }
      } catch {
        // Sin sesión o error de red: no forzamos nada.
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    checkFlag();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading || !mustChange || accountId === null) {
    return null;
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm"
      >
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-gray-200/60 overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-red/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-orange/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

          <div className="relative px-5 sm:px-8 pt-6 sm:pt-8 pb-6">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-red to-brand-dark-red flex items-center justify-center mb-4 shadow-lg shadow-brand-red/20">
              <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
              </svg>
            </div>

            <h3 className="text-xl font-black text-black text-center mb-2">
              Cambia tu contraseña
            </h3>
            <p className="text-sm text-gray-500 font-semibold text-center mb-6">
              Por seguridad, el administrador restableció tu contraseña. Establece una nueva antes de continuar.
            </p>

            <ChangePasswordForm
              accountId={accountId}
              accountType="user"
              forced
              onSuccess={() => window.location.reload()}
            />
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
