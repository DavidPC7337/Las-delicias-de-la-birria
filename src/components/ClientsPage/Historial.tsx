import { motion } from "framer-motion";

const historial = [
  { id: "#H-024", fecha: "20 Jun 2026", items: "1x Birria Tradicional", total: "$150", metodo: "Tarjeta" },
  { id: "#H-023", fecha: "18 Jun 2026", items: "2x Tacos de Birria, 1x Consomé", total: "$210", metodo: "Efectivo" },
  { id: "#H-022", fecha: "15 Jun 2026", items: "1x Combo Familiar", total: "$520", metodo: "Tarjeta" },
  { id: "#H-021", fecha: "12 Jun 2026", items: "3x Birria de Res, 3x Refrescos", total: "$380", metodo: "Tarjeta" },
  { id: "#H-020", fecha: "10 Jun 2026", items: "1x Orden de Tacos, 1x Quesadilla", total: "$190", metodo: "Efectivo" },
  { id: "#H-019", fecha: "08 Jun 2026", items: "2x Consomé, 6x Tortillas", total: "$160", metodo: "Tarjeta" },
];

export default function Historial() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <p className="text-sm text-gray-500 font-semibold">
        Total de pedidos: <span className="text-black font-black">24</span>
      </p>

      <div className="bg-white rounded-2xl shadow-xl border border-gray-200/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200/60 bg-gray-50">
                <th className="text-left px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Pedido</th>
                <th className="text-left px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Fecha</th>
                <th className="text-left px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest hidden md:table-cell">Items</th>
                <th className="text-left px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest hidden sm:table-cell">Método</th>
                <th className="text-right px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Total</th>
              </tr>
            </thead>
            <tbody>
              {historial.map((item, i) => (
                <motion.tr
                  key={item.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <span className="text-sm font-bold text-black">{item.id}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-semibold">
                    {item.fecha}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-semibold hidden md:table-cell">
                    {item.items}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-semibold hidden sm:table-cell">
                    {item.metodo}
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-black text-black">
                    {item.total}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
