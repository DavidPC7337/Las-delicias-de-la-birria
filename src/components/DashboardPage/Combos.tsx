import { motion } from "framer-motion";

export default function Combos() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0 }}
          className="relative bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
        >
          <div className="absolute -top-2 -right-2 z-10">
            <span className="bg-brand-red text-white text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-xl">Popular</span>
          </div>
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-base font-black text-black uppercase tracking-tight pr-2">Combo Familiar</h3>
            <div className="text-right shrink-0">
              <p className="text-xl font-black text-brand-red">$450</p>
              <p className="text-[10px] text-gray-400 line-through font-semibold">$560</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 font-semibold mb-3 leading-tight">El festín perfecto para compartir en familia</p>
          <div className="bg-gray-50 rounded-xl p-3 mb-4">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-2">Incluye:</p>
            <ul className="space-y-1">
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                4 Birrias de Res
              </li>
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                2 Consomés
              </li>
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                1 Orden de Tortillas
              </li>
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Salsas
              </li>
            </ul>
          </div>
          <span className="text-[10px] font-black text-green-600 bg-green-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
            Ahorras $110 (20%)
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.08 }}
          className="relative bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
        >
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-base font-black text-black uppercase tracking-tight pr-2">Combo Parejas</h3>
            <div className="text-right shrink-0">
              <p className="text-xl font-black text-brand-red">$280</p>
              <p className="text-[10px] text-gray-400 line-through font-semibold">$360</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 font-semibold mb-3 leading-tight">Ideal para una cita inolvidable</p>
          <div className="bg-gray-50 rounded-xl p-3 mb-4">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-2">Incluye:</p>
            <ul className="space-y-1">
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                2 Birrias de Res
              </li>
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                1 Quesabirria
              </li>
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                1 Consomé
              </li>
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                2 Refrescos
              </li>
            </ul>
          </div>
          <span className="text-[10px] font-black text-green-600 bg-green-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
            Ahorras $80 (22%)
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.16 }}
          className="relative bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
        >
          <div className="absolute -top-2 -right-2 z-10">
            <span className="bg-brand-red text-white text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-xl">Popular</span>
          </div>
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-base font-black text-black uppercase tracking-tight pr-2">Combo Taquero</h3>
            <div className="text-right shrink-0">
              <p className="text-xl font-black text-brand-red">$320</p>
              <p className="text-[10px] text-gray-400 line-through font-semibold">$410</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 font-semibold mb-3 leading-tight">Para los amantes de los tacos</p>
          <div className="bg-gray-50 rounded-xl p-3 mb-4">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-2">Incluye:</p>
            <ul className="space-y-1">
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                6 Tacos (a elegir)
              </li>
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                1 Orden de Guacamole
              </li>
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Salsas
              </li>
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                3 Refrescos
              </li>
            </ul>
          </div>
          <span className="text-[10px] font-black text-green-600 bg-green-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
            Ahorras $90 (22%)
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.24 }}
          className="relative bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
        >
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-base font-black text-black uppercase tracking-tight pr-2">Combo Ejecutivo</h3>
            <div className="text-right shrink-0">
              <p className="text-xl font-black text-brand-red">$160</p>
              <p className="text-[10px] text-gray-400 line-through font-semibold">$200</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 font-semibold mb-3 leading-tight">Rápido y sustancioso para el lunch</p>
          <div className="bg-gray-50 rounded-xl p-3 mb-4">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-2">Incluye:</p>
            <ul className="space-y-1">
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                1 Torta de Birria
              </li>
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                1 Consomé chico
              </li>
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                1 Refresco
              </li>
            </ul>
          </div>
          <span className="text-[10px] font-black text-green-600 bg-green-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
            Ahorras $40 (20%)
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.32 }}
          className="relative bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
        >
          <div className="absolute -top-2 -right-2 z-10">
            <span className="bg-brand-red text-white text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-xl">Popular</span>
          </div>
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-base font-black text-black uppercase tracking-tight pr-2">Combo Mega Birria</h3>
            <div className="text-right shrink-0">
              <p className="text-xl font-black text-brand-red">$680</p>
              <p className="text-[10px] text-gray-400 line-through font-semibold">$850</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 font-semibold mb-3 leading-tight">La experiencia birria definitiva</p>
          <div className="bg-gray-50 rounded-xl p-3 mb-4">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-2">Incluye:</p>
            <ul className="space-y-1">
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                6 Birrias de Res
              </li>
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                3 Quesabirrias
              </li>
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                3 Consomés
              </li>
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Salsas variadas
              </li>
            </ul>
          </div>
          <span className="text-[10px] font-black text-green-600 bg-green-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
            Ahorras $170 (20%)
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
          className="relative bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
        >
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-base font-black text-black uppercase tracking-tight pr-2">Combo Infantil</h3>
            <div className="text-right shrink-0">
              <p className="text-xl font-black text-brand-red">$120</p>
              <p className="text-[10px] text-gray-400 line-through font-semibold">$150</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 font-semibold mb-3 leading-tight">Porciones pequeñas para los pequeños</p>
          <div className="bg-gray-50 rounded-xl p-3 mb-4">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-2">Incluye:</p>
            <ul className="space-y-1">
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                1 Taco de Birria
              </li>
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                1 Consomé chico
              </li>
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                1 Jugo
              </li>
              <li className="flex items-center gap-2 text-[11px] text-gray-600 font-semibold">
                <svg className="w-3 h-3 text-brand-red shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Sorprendente
              </li>
            </ul>
          </div>
          <span className="text-[10px] font-black text-green-600 bg-green-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
            Ahorras $30 (20%)
          </span>
        </motion.div>
      </div>
    </motion.div>
  );
}
