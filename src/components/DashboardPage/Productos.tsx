import { motion } from "framer-motion";

export default function Productos() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <div>
        <h3 className="text-sm font-black text-black uppercase tracking-wider mb-4">
          Birria <span className="text-gray-400 font-bold ml-2">(3)</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0 }}
            className="group bg-white rounded-2xl shadow-xl border border-gray-200/60 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <div className="relative h-40 overflow-hidden">
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors z-10" />
              <img src="/10-PlatoBirria.jpg" alt="Birria de Res" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute top-3 right-3 z-20">
                <span className="bg-white/90 text-brand-red text-[10px] font-black px-3 py-1 rounded-full shadow-md">$150</span>
              </div>
            </div>
            <div className="p-4">
              <h4 className="text-sm font-black text-black">Birria de Res</h4>
              <p className="text-[11px] text-gray-500 font-semibold mt-0.5 leading-tight">Plato tradicional de birria con consomé</p>
              <div className="mt-3">
                <span className="text-[10px] font-bold text-brand-red bg-brand-red/10 px-2.5 py-0.5 rounded-full uppercase tracking-wider">Birria</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.06 }}
            className="group bg-white rounded-2xl shadow-xl border border-gray-200/60 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <div className="relative h-40 overflow-hidden">
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors z-10" />
              <img src="/10-PlatoBirria.jpg" alt="Quesabirria" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute top-3 right-3 z-20">
                <span className="bg-white/90 text-brand-red text-[10px] font-black px-3 py-1 rounded-full shadow-md">$120</span>
              </div>
            </div>
            <div className="p-4">
              <h4 className="text-sm font-black text-black">Quesabirria</h4>
              <p className="text-[11px] text-gray-500 font-semibold mt-0.5 leading-tight">Tortilla rellena de birria y queso fundido</p>
              <div className="mt-3">
                <span className="text-[10px] font-bold text-brand-red bg-brand-red/10 px-2.5 py-0.5 rounded-full uppercase tracking-wider">Birria</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.12 }}
            className="group bg-white rounded-2xl shadow-xl border border-gray-200/60 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <div className="relative h-40 overflow-hidden">
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors z-10" />
              <img src="/10-PlatoBirria.jpg" alt="Consomé" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute top-3 right-3 z-20">
                <span className="bg-white/90 text-brand-red text-[10px] font-black px-3 py-1 rounded-full shadow-md">$80</span>
              </div>
            </div>
            <div className="p-4">
              <h4 className="text-sm font-black text-black">Consomé</h4>
              <p className="text-[11px] text-gray-500 font-semibold mt-0.5 leading-tight">Caldo de res con especias tradicionales</p>
              <div className="mt-3">
                <span className="text-[10px] font-bold text-brand-red bg-brand-red/10 px-2.5 py-0.5 rounded-full uppercase tracking-wider">Birria</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-black text-black uppercase tracking-wider mb-4">
          Tacos <span className="text-gray-400 font-bold ml-2">(3)</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.18 }}
            className="group bg-white rounded-2xl shadow-xl border border-gray-200/60 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <div className="relative h-40 overflow-hidden">
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors z-10" />
              <img src="/10-PlatoBirria.jpg" alt="Taco de Birria" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute top-3 right-3 z-20">
                <span className="bg-white/90 text-brand-red text-[10px] font-black px-3 py-1 rounded-full shadow-md">$45</span>
              </div>
            </div>
            <div className="p-4">
              <h4 className="text-sm font-black text-black">Taco de Birria</h4>
              <p className="text-[11px] text-gray-500 font-semibold mt-0.5 leading-tight">Taco dorado con birria y salsa</p>
              <div className="mt-3">
                <span className="text-[10px] font-bold text-brand-orange bg-brand-orange/10 px-2.5 py-0.5 rounded-full uppercase tracking-wider">Tacos</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.24 }}
            className="group bg-white rounded-2xl shadow-xl border border-gray-200/60 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <div className="relative h-40 overflow-hidden">
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors z-10" />
              <img src="/10-PlatoBirria.jpg" alt="Taco de Pastor" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute top-3 right-3 z-20">
                <span className="bg-white/90 text-brand-red text-[10px] font-black px-3 py-1 rounded-full shadow-md">$40</span>
              </div>
            </div>
            <div className="p-4">
              <h4 className="text-sm font-black text-black">Taco de Pastor</h4>
              <p className="text-[11px] text-gray-500 font-semibold mt-0.5 leading-tight">Taco al pastor con piña y cebolla</p>
              <div className="mt-3">
                <span className="text-[10px] font-bold text-brand-orange bg-brand-orange/10 px-2.5 py-0.5 rounded-full uppercase tracking-wider">Tacos</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
            className="group bg-white rounded-2xl shadow-xl border border-gray-200/60 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <div className="relative h-40 overflow-hidden">
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors z-10" />
              <img src="/10-PlatoBirria.jpg" alt="Taco de Suadero" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute top-3 right-3 z-20">
                <span className="bg-white/90 text-brand-red text-[10px] font-black px-3 py-1 rounded-full shadow-md">$45</span>
              </div>
            </div>
            <div className="p-4">
              <h4 className="text-sm font-black text-black">Taco de Suadero</h4>
              <p className="text-[11px] text-gray-500 font-semibold mt-0.5 leading-tight">Taco de suadero bañado en su jugo</p>
              <div className="mt-3">
                <span className="text-[10px] font-bold text-brand-orange bg-brand-orange/10 px-2.5 py-0.5 rounded-full uppercase tracking-wider">Tacos</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-black text-black uppercase tracking-wider mb-4">
          Tortas <span className="text-gray-400 font-bold ml-2">(3)</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.36 }}
            className="group bg-white rounded-2xl shadow-xl border border-gray-200/60 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <div className="relative h-40 overflow-hidden">
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors z-10" />
              <img src="/10-PlatoBirria.jpg" alt="Torta de Birria" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute top-3 right-3 z-20">
                <span className="bg-white/90 text-brand-red text-[10px] font-black px-3 py-1 rounded-full shadow-md">$95</span>
              </div>
            </div>
            <div className="p-4">
              <h4 className="text-sm font-black text-black">Torta de Birria</h4>
              <p className="text-[11px] text-gray-500 font-semibold mt-0.5 leading-tight">Torta bañada en consomé con birria</p>
              <div className="mt-3">
                <span className="text-[10px] font-bold text-brand-yellow bg-brand-yellow/20 text-yellow-800 px-2.5 py-0.5 rounded-full uppercase tracking-wider">Tortas</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.42 }}
            className="group bg-white rounded-2xl shadow-xl border border-gray-200/60 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <div className="relative h-40 overflow-hidden">
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors z-10" />
              <img src="/10-PlatoBirria.jpg" alt="Torta de Pastor" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute top-3 right-3 z-20">
                <span className="bg-white/90 text-brand-red text-[10px] font-black px-3 py-1 rounded-full shadow-md">$85</span>
              </div>
            </div>
            <div className="p-4">
              <h4 className="text-sm font-black text-black">Torta de Pastor</h4>
              <p className="text-[11px] text-gray-500 font-semibold mt-0.5 leading-tight">Torta de pastor con aguacate y frijoles</p>
              <div className="mt-3">
                <span className="text-[10px] font-bold text-brand-yellow bg-brand-yellow/20 text-yellow-800 px-2.5 py-0.5 rounded-full uppercase tracking-wider">Tortas</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.48 }}
            className="group bg-white rounded-2xl shadow-xl border border-gray-200/60 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <div className="relative h-40 overflow-hidden">
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors z-10" />
              <img src="/10-PlatoBirria.jpg" alt="Torta Cubana" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute top-3 right-3 z-20">
                <span className="bg-white/90 text-brand-red text-[10px] font-black px-3 py-1 rounded-full shadow-md">$110</span>
              </div>
            </div>
            <div className="p-4">
              <h4 className="text-sm font-black text-black">Torta Cubana</h4>
              <p className="text-[11px] text-gray-500 font-semibold mt-0.5 leading-tight">Torta con surtido de carnes y quesos</p>
              <div className="mt-3">
                <span className="text-[10px] font-bold text-brand-yellow bg-brand-yellow/20 text-yellow-800 px-2.5 py-0.5 rounded-full uppercase tracking-wider">Tortas</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
