import { useState } from "react";
import { motion } from "framer-motion";

export default function Clientes() {
  const [search, setSearch] = useState("");

  const showRow1 = !search || "maría garcía lópez".includes(search.toLowerCase());
  const showRow2 = !search || "juan pérez hernández".includes(search.toLowerCase());
  const showRow3 = !search || "ana martínez ruiz".includes(search.toLowerCase());
  const showRow4 = !search || "carlos sánchez mora".includes(search.toLowerCase());
  const showRow5 = !search || "sofía ramírez díaz".includes(search.toLowerCase());
  const showRow6 = !search || "miguel torres vega".includes(search.toLowerCase());
  const showRow7 = !search || "laura jiménez cruz".includes(search.toLowerCase());
  const showRow8 = !search || "roberto flores ríos".includes(search.toLowerCase());

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <p className="text-sm text-gray-500 font-semibold">
          Total de clientes: <span className="text-black font-black">8</span>
        </p>
        <div className="relative w-full sm:w-72">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text" placeholder="Buscar cliente..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-gray-200/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200/60 bg-gray-50">
                <th className="text-left px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">#</th>
                <th className="text-left px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Nombre</th>
                <th className="text-left px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest hidden md:table-cell">Email</th>
                <th className="text-left px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest hidden sm:table-cell">Teléfono</th>
                <th className="text-center px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Compras</th>
                <th className="text-right px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Total</th>
              </tr>
            </thead>
            <tbody>
              {showRow1 && (
                <motion.tr
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                >
                  <td className="px-6 py-4 text-sm font-bold text-gray-400">01</td>
                  <td className="px-6 py-4"><span className="text-sm font-bold text-black">María García López</span></td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-semibold hidden md:table-cell">maria.garcia@email.com</td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-semibold hidden sm:table-cell">+52 555-1234</td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 text-xs font-black text-brand-red bg-brand-red/10 rounded-full">12</span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-black text-black">$8,450</td>
                </motion.tr>
              )}
              {showRow2 && (
                <motion.tr
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 }}
                  className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                >
                  <td className="px-6 py-4 text-sm font-bold text-gray-400">02</td>
                  <td className="px-6 py-4"><span className="text-sm font-bold text-black">Juan Pérez Hernández</span></td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-semibold hidden md:table-cell">juan.perez@email.com</td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-semibold hidden sm:table-cell">+52 555-5678</td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 text-xs font-black text-brand-red bg-brand-red/10 rounded-full">8</span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-black text-black">$6,320</td>
                </motion.tr>
              )}
              {showRow3 && (
                <motion.tr
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 }}
                  className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                >
                  <td className="px-6 py-4 text-sm font-bold text-gray-400">03</td>
                  <td className="px-6 py-4"><span className="text-sm font-bold text-black">Ana Martínez Ruiz</span></td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-semibold hidden md:table-cell">ana.martinez@email.com</td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-semibold hidden sm:table-cell">+52 555-9012</td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 text-xs font-black text-brand-red bg-brand-red/10 rounded-full">15</span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-black text-black">$12,400</td>
                </motion.tr>
              )}
              {showRow4 && (
                <motion.tr
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.12 }}
                  className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                >
                  <td className="px-6 py-4 text-sm font-bold text-gray-400">04</td>
                  <td className="px-6 py-4"><span className="text-sm font-bold text-black">Carlos Sánchez Mora</span></td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-semibold hidden md:table-cell">carlos.sanchez@email.com</td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-semibold hidden sm:table-cell">+52 555-3456</td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 text-xs font-black text-brand-red bg-brand-red/10 rounded-full">5</span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-black text-black">$3,200</td>
                </motion.tr>
              )}
              {showRow5 && (
                <motion.tr
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.16 }}
                  className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                >
                  <td className="px-6 py-4 text-sm font-bold text-gray-400">05</td>
                  <td className="px-6 py-4"><span className="text-sm font-bold text-black">Sofía Ramírez Díaz</span></td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-semibold hidden md:table-cell">sofia.ramirez@email.com</td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-semibold hidden sm:table-cell">+52 555-7890</td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 text-xs font-black text-brand-red bg-brand-red/10 rounded-full">20</span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-black text-black">$18,700</td>
                </motion.tr>
              )}
              {showRow6 && (
                <motion.tr
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                >
                  <td className="px-6 py-4 text-sm font-bold text-gray-400">06</td>
                  <td className="px-6 py-4"><span className="text-sm font-bold text-black">Miguel Torres Vega</span></td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-semibold hidden md:table-cell">miguel.torres@email.com</td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-semibold hidden sm:table-cell">+52 555-2345</td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 text-xs font-black text-brand-red bg-brand-red/10 rounded-full">3</span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-black text-black">$2,150</td>
                </motion.tr>
              )}
              {showRow7 && (
                <motion.tr
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.24 }}
                  className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                >
                  <td className="px-6 py-4 text-sm font-bold text-gray-400">07</td>
                  <td className="px-6 py-4"><span className="text-sm font-bold text-black">Laura Jiménez Cruz</span></td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-semibold hidden md:table-cell">laura.jimenez@email.com</td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-semibold hidden sm:table-cell">+52 555-6789</td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 text-xs font-black text-brand-red bg-brand-red/10 rounded-full">10</span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-black text-black">$7,800</td>
                </motion.tr>
              )}
              {showRow8 && (
                <motion.tr
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.28 }}
                  className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                >
                  <td className="px-6 py-4 text-sm font-bold text-gray-400">08</td>
                  <td className="px-6 py-4"><span className="text-sm font-bold text-black">Roberto Flores Ríos</span></td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-semibold hidden md:table-cell">roberto.flores@email.com</td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-semibold hidden sm:table-cell">+52 555-0123</td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 text-xs font-black text-brand-red bg-brand-red/10 rounded-full">7</span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-black text-black">$5,100</td>
                </motion.tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
