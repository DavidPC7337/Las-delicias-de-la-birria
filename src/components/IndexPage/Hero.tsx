import { motion } from "framer-motion";

export const IndexHero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center bg-[#e8e8e3] overflow-hidden">
      <div className="absolute inset-0 opacity-15">
        <picture>
          <source srcSet="/10-PlatoBirria.webp" type="image/webp" />
          <img
            src="/10-PlatoBirria.jpg"
            alt=""
            className="w-full h-full object-cover"
            style={{
              filter: "blur(8px) brightness(0.45)",
              transform: "scale(1.2)",
            }}
            fetchPriority="high"
            loading="eager"
            width="1920"
            height="1080"
          />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#e8e8e3]" />
      </div>

      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
        className="absolute top-0 right-0 w-96 h-96 bg-brand-red/[0.06] rounded-full -translate-y-1/2 translate-x-1/4"
      />
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.4 }}
        className="absolute bottom-0 left-0 w-72 h-72 bg-brand-red/[0.06] rounded-full translate-y-1/2 -translate-x-1/4"
      />
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.6 }}
        className="absolute top-1/4 left-[10%] w-32 h-32 bg-brand-red/[0.04] rounded-full"
      />
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.7 }}
        className="absolute bottom-1/3 right-[12%] w-24 h-24 bg-brand-red/[0.04] rounded-full"
      />

      <div className="relative z-10 text-center max-w-3xl px-6">
        <motion.div
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <span className="inline-block bg-white/70 backdrop-blur-sm text-brand-red text-[0.65rem] font-black px-4 py-1.5 rounded-full tracking-[0.35em] uppercase shadow-sm border border-white/50">
            Desde 1985
          </span>
        </motion.div>

        <motion.h1
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
          className="text-[clamp(2.5rem,10vw,6rem)] font-black text-black leading-[0.85] tracking-tighter m-0 mt-8"
        >
          LAS DELICIAS
        </motion.h1>

        <motion.div
          initial={{ scale: 0, rotate: 0 }}
          animate={{ scale: 1, rotate: -20 }}
          transition={{ type: "spring", stiffness: 400, damping: 20, delay: 1 }}
          className="text-[clamp(1.5rem,5vw,3.5rem)] font-black text-brand-red my-1"
        >
          DE
        </motion.div>

        <motion.h1
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4, ease: "easeOut" }}
          className="text-[clamp(2.5rem,10vw,6rem)] font-black text-black leading-[0.85] tracking-tighter m-0"
        >
          LA BIRRIA
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-[0.75rem] text-gray-500 font-semibold my-8 tracking-[0.3em]"
        >
          TRADICIÓN EN CADA BOCADO
        </motion.p>

        <motion.a
          href="/menu"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.05, backgroundColor: "#000000" }}
          whileTap={{ scale: 0.95 }}
          transition={{
            type: "spring",
            stiffness: 400,
            damping: 15,
            delay: 0.3,
          }}
          className="inline-block bg-brand-red text-white px-8 py-3 text-xs font-bold uppercase tracking-widest rounded-full shadow-lg shadow-brand-red/25 cursor-pointer"
        >
          ¡RESERVAR AHORA!
        </motion.a>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#e8e8e3] to-transparent pointer-events-none" />
    </section>
  );
};
