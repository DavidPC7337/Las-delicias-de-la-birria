import { motion } from "framer-motion";

export default function Resumen() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6 hover:shadow-xl transition-shadow"
        >
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Ventas Totales</p>
          <p className="text-2xl md:text-3xl font-black text-black mt-1">$284,500</p>
          <p className="text-xs font-bold text-green-600 mt-2">+12.5% vs mes anterior</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.08 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6 hover:shadow-xl transition-shadow"
        >
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Clientes Registrados</p>
          <p className="text-2xl md:text-3xl font-black text-black mt-1">1,248</p>
          <p className="text-xs font-bold text-green-600 mt-2">+8.2% vs mes anterior</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.16 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6 hover:shadow-xl transition-shadow"
        >
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Productos</p>
          <p className="text-2xl md:text-3xl font-black text-black mt-1">25</p>
          <p className="text-xs font-bold text-green-600 mt-2">3 nuevas recetas</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.24 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6 hover:shadow-xl transition-shadow"
        >
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Combos</p>
          <p className="text-2xl md:text-3xl font-black text-black mt-1">8</p>
          <p className="text-xs font-bold text-gray-400 mt-2">2 combos populares</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6"
        >
          <h3 className="text-sm font-black text-black uppercase tracking-wider mb-6">Ventas Semanales</h3>
          <div className="flex items-end justify-between gap-2 h-48">
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">32</span>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: "58%" }}
                transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
                className="w-full max-w-[40px] bg-brand-red rounded-t-md"
              />
              <span className="text-[10px] font-bold text-gray-400 uppercase">Dom</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">45</span>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: "82%" }}
                transition={{ duration: 0.5, ease: "easeOut", delay: 0.15 }}
                className="w-full max-w-[40px] bg-brand-red rounded-t-md"
              />
              <span className="text-[10px] font-bold text-gray-400 uppercase">Lun</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">28</span>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: "51%" }}
                transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
                className="w-full max-w-[40px] bg-brand-red rounded-t-md"
              />
              <span className="text-[10px] font-bold text-gray-400 uppercase">Mar</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">52</span>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: "95%" }}
                transition={{ duration: 0.5, ease: "easeOut", delay: 0.25 }}
                className="w-full max-w-[40px] bg-brand-red rounded-t-md"
              />
              <span className="text-[10px] font-bold text-gray-400 uppercase">Mié</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">38</span>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: "69%" }}
                transition={{ duration: 0.5, ease: "easeOut", delay: 0.3 }}
                className="w-full max-w-[40px] bg-brand-red rounded-t-md"
              />
              <span className="text-[10px] font-bold text-gray-400 uppercase">Jue</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">41</span>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: "75%" }}
                transition={{ duration: 0.5, ease: "easeOut", delay: 0.35 }}
                className="w-full max-w-[40px] bg-brand-red rounded-t-md"
              />
              <span className="text-[10px] font-bold text-gray-400 uppercase">Vie</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-black text-gray-500">55</span>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: "100%" }}
                transition={{ duration: 0.5, ease: "easeOut", delay: 0.4 }}
                className="w-full max-w-[40px] bg-brand-red rounded-t-md"
              />
              <span className="text-[10px] font-bold text-gray-400 uppercase">Sáb</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6"
        >
          <h3 className="text-sm font-black text-black uppercase tracking-wider mb-6">Productos Más Vendidos</h3>
          <div className="space-y-5">
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-black">Birria de Res</span>
                <span className="text-xs font-black text-gray-500">142 vendidos</span>
              </div>
              <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 0.6, ease: "easeOut", delay: 0.3 }}
                  className="h-full rounded-full bg-brand-red"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-black">Quesabirria</span>
                <span className="text-xs font-black text-gray-500">98 vendidos</span>
              </div>
              <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "69%" }}
                  transition={{ duration: 0.6, ease: "easeOut", delay: 0.4 }}
                  className="h-full rounded-full bg-brand-orange"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-black">Consomé</span>
                <span className="text-xs font-black text-gray-500">76 vendidos</span>
              </div>
              <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "54%" }}
                  transition={{ duration: 0.6, ease: "easeOut", delay: 0.5 }}
                  className="h-full rounded-full bg-brand-yellow"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-black">Taco de Birria</span>
                <span className="text-xs font-black text-gray-500">65 vendidos</span>
              </div>
              <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "46%" }}
                  transition={{ duration: 0.6, ease: "easeOut", delay: 0.6 }}
                  className="h-full rounded-full bg-brand-dark-red"
                />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
