import { motion } from "framer-motion";

const pedidos = [
  {
    id: "#P-001",
    fecha: "25 Jun 2026",
    items: "2x Birria Tradicional, 1x Consomé, 2x Tortillas",
    total: "$320",
    estado: "En preparación" as const,
  },
  {
    id: "#P-002",
    fecha: "24 Jun 2026",
    items: "1x Combo Familiar, 3x Refrescos",
    total: "$580",
    estado: "En camino" as const,
  },
  {
    id: "#P-003",
    fecha: "23 Jun 2026",
    items: "3x Birria de Res, 1x Quesadilla",
    total: "$410",
    estado: "Entregado" as const,
  },
  {
    id: "#P-004",
    fecha: "22 Jun 2026",
    items: "1x Orden de Tacos, 2x Consomé",
    total: "$250",
    estado: "Pendiente" as const,
  },
];

const estadoStyles: Record<string, string> = {
  "En preparación": "text-amber-600 bg-amber-50",
  "En camino": "text-blue-600 bg-blue-50",
  Entregado: "text-green-600 bg-green-50",
  Pendiente: "text-gray-600 bg-gray-100",
};

export default function Pedidos() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <p className="text-sm text-gray-500 font-semibold">
        Pedidos activos: <span className="text-black font-black">4</span>
      </p>

      <div className="grid gap-4">
        {pedidos.map((pedido, i) => (
          <motion.div
            key={pedido.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h4 className="text-sm font-black text-black uppercase tracking-tight">
                  {pedido.id}
                </h4>
                <p className="text-xs font-semibold text-gray-400 mt-0.5">
                  {pedido.fecha}
                </p>
              </div>
              <span
                className={`inline-flex px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-full ${
                  estadoStyles[pedido.estado]
                }`}
              >
                {pedido.estado}
              </span>
            </div>
            <p className="text-sm text-gray-600 font-semibold mb-3">
              {pedido.items}
            </p>
            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                Total
              </span>
              <span className="text-base font-black text-black">
                {pedido.total}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
