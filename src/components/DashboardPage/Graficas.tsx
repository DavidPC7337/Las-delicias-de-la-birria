import { motion } from "framer-motion";

export default function Graficas() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6 lg:col-span-2"
        >
          <h3 className="text-sm font-black text-black uppercase tracking-wider mb-6">Ventas Mensuales del Año</h3>
          <div className="flex items-end justify-between gap-1.5 sm:gap-3 h-52">
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">38%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "53%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0 }} className="w-full max-w-[48px] rounded-t-md bg-brand-red" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">Ene</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">42%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "58%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.05 }} className="w-full max-w-[48px] rounded-t-md bg-brand-red" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">Feb</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">35%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "49%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }} className="w-full max-w-[48px] rounded-t-md bg-brand-red" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">Mar</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">48%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "67%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.15 }} className="w-full max-w-[48px] rounded-t-md bg-brand-red" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">Abr</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">52%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "72%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }} className="w-full max-w-[48px] rounded-t-md bg-brand-red" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">May</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">55%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "76%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.25 }} className="w-full max-w-[48px] rounded-t-md bg-brand-red" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">Jun</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">50%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "69%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.3 }} className="w-full max-w-[48px] rounded-t-md bg-brand-red" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">Jul</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">58%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "81%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.35 }} className="w-full max-w-[48px] rounded-t-md bg-brand-red" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">Ago</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">46%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "64%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.4 }} className="w-full max-w-[48px] rounded-t-md bg-brand-red" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">Sep</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">53%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "74%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.45 }} className="w-full max-w-[48px] rounded-t-md bg-brand-red" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">Oct</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">60%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "83%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.5 }} className="w-full max-w-[48px] rounded-t-md bg-brand-red" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">Nov</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">72%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "100%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.55 }} className="w-full max-w-[48px] rounded-t-md bg-brand-red" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">Dic</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6"
        >
          <h3 className="text-sm font-black text-black uppercase tracking-wider mb-6">Ventas por Categoría</h3>
          <div className="flex items-end justify-between gap-1.5 sm:gap-3 h-52">
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">45%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "100%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0 }} className="w-full max-w-[48px] rounded-t-md bg-brand-red" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">Birria</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">28%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "62%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }} className="w-full max-w-[48px] rounded-t-md bg-brand-orange" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">Tacos</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">18%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "40%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }} className="w-full max-w-[48px] rounded-t-md bg-brand-yellow" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">Tortas</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">22%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "49%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.3 }} className="w-full max-w-[48px] rounded-t-md bg-brand-dark-red" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">Bebidas</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">12%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "27%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.4 }} className="w-full max-w-[48px] rounded-t-md bg-gray-400" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">Postres</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6"
        >
          <h3 className="text-sm font-black text-black uppercase tracking-wider mb-6">Horarios de Mayor Demanda</h3>
          <div className="flex items-end justify-between gap-1.5 sm:gap-3 h-52">
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">20%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "31%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0 }} className="w-full max-w-[48px] rounded-t-md bg-brand-orange" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">12pm</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">45%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "69%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.08 }} className="w-full max-w-[48px] rounded-t-md bg-brand-orange" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">1pm</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">65%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "100%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.16 }} className="w-full max-w-[48px] rounded-t-md bg-brand-orange" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">2pm</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">40%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "62%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.24 }} className="w-full max-w-[48px] rounded-t-md bg-brand-orange" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">3pm</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">35%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "54%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.32 }} className="w-full max-w-[48px] rounded-t-md bg-brand-orange" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">7pm</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">55%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "85%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.4 }} className="w-full max-w-[48px] rounded-t-md bg-brand-orange" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">8pm</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">50%</span>
              <motion.div initial={{ height: 0 }} animate={{ height: "77%" }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.48 }} className="w-full max-w-[48px] rounded-t-md bg-brand-orange" />
              <span className="text-[9px] font-bold text-gray-400 uppercase">9pm</span>
            </div>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3 }}
        className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6"
      >
        <h3 className="text-sm font-black text-black uppercase tracking-wider mb-6">Distribución de Ventas</h3>
        <div className="flex flex-col sm:flex-row items-center gap-8 justify-center">
          <div className="relative w-48 h-48">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f3f4f6" strokeWidth="3" />
              <motion.circle
                cx="18" cy="18" r="15.9" fill="none" stroke="#dc2626" strokeWidth="3"
                strokeDasharray="100" strokeLinecap="round"
                initial={{ strokeDashoffset: 100 }}
                animate={{ strokeDashoffset: 55 }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
              <motion.circle
                cx="18" cy="18" r="15.9" fill="none" stroke="#f97316" strokeWidth="3"
                strokeDasharray="100" strokeLinecap="round"
                initial={{ strokeDashoffset: 100 }}
                animate={{ strokeDashoffset: 27 }}
                transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
              />
              <motion.circle
                cx="18" cy="18" r="15.9" fill="none" stroke="#fbbf24" strokeWidth="3"
                strokeDasharray="100" strokeLinecap="round"
                initial={{ strokeDashoffset: 100 }}
                animate={{ strokeDashoffset: 9 }}
                transition={{ duration: 1, ease: "easeOut", delay: 0.4 }}
              />
              <motion.circle
                cx="18" cy="18" r="15.9" fill="none" stroke="#922b21" strokeWidth="3"
                strokeDasharray="100" strokeLinecap="round"
                initial={{ strokeDashoffset: 100 }}
                animate={{ strokeDashoffset: -13 }}
                transition={{ duration: 1, ease: "easeOut", delay: 0.6 }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-black text-black">100%</span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-brand-red" />
              <span className="text-sm font-bold text-gray-600">Birria</span>
              <span className="text-sm font-black text-black ml-auto">45%</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-brand-orange" />
              <span className="text-sm font-bold text-gray-600">Tacos</span>
              <span className="text-sm font-black text-black ml-auto">28%</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-brand-yellow" />
              <span className="text-sm font-bold text-gray-600">Tortas</span>
              <span className="text-sm font-black text-black ml-auto">18%</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-brand-dark-red" />
              <span className="text-sm font-bold text-gray-600">Bebidas</span>
              <span className="text-sm font-black text-black ml-auto">22%</span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
