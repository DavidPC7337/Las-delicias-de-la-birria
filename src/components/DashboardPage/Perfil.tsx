import { motion } from "framer-motion";
import { useEffect, useState } from "react";

type UserProfile = {
  id: number;
  nombre: string;
  correo: string;
  rol: string;
  estaActivo: boolean;
};

export default function Perfil() {
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem("token");

      if (!token) return;

      console.log(token);

      try {
        const response = await fetch("http://localhost:4321/api/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const result = await response.json();
        if (!result.success) return;
        setUser(result.data);
      } catch (err) {
        console.error(err);
      }
    };

    loadUser();
  }, []);

  if (!user) {
    return (
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-sm font-semibold text-gray-400"
      >
        No se pudo cargar la información del usuario.
      </motion.p>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-8"
        >
          <div className="flex items-center gap-5 mb-8">
            <div className="w-16 h-16 rounded-full bg-brand-red/10 flex items-center justify-center">
              <span className="text-2xl font-black text-brand-red uppercase">
                {user.nombre.charAt(0)}
              </span>
            </div>
            <div>
              <h3 className="text-xl font-black text-black uppercase tracking-tight">
                {user.nombre}
              </h3>
              <p className="text-sm font-semibold text-gray-500">
                {user.correo}
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                Rol
              </span>
              <span className="text-sm font-black text-black uppercase">
                {user.rol}
              </span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                Estado
              </span>
              <span
                className={`text-xs font-black uppercase ${
                  user.estaActivo ? "text-green-600" : "text-red-600"
                }`}
              >
                {user.estaActivo ? "Activo" : "Inactivo"}
              </span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                ID
              </span>
              <span className="text-sm font-black text-black">#{user.id}</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-8"
        >
          <h3 className="text-sm font-black text-black uppercase tracking-wider mb-6">
            Accesos Rápidos
          </h3>
          <div className="space-y-3">
            <button
              onClick={() => {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                window.location.href = "/";
              }}
              className="flex items-center gap-4 w-full px-4 py-3.5 text-sm font-bold uppercase tracking-wider text-gray-500 hover:text-brand-red hover:bg-red-50 rounded-xl transition-all duration-200"
            >
              <svg
                className="w-5 h-5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.8}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"
                />
              </svg>
              Cerrar Sesión
            </button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
