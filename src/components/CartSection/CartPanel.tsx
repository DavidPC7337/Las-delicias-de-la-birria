import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBagIcon } from "@heroicons/react/16/solid";

const STATIC_ITEMS = [
  { id: "1", name: "Birria de Res", price: 150, quantity: 2 },
  { id: "2", name: "Quesabirria", price: 120, quantity: 1 },
  { id: "3", name: "Consomé", price: 80, quantity: 3 },
];

export default function CartPanel() {
  const [open, setOpen] = useState(false);

  const total = STATIC_ITEMS.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  return (
    <>
      <button
        aria-label="Abrir carrito de compras"
        onClick={() => setOpen(true)}
        className="relative text-white hover:text-slate-900 transition-colors"
      >
        <ShoppingBagIcon className="w-7" />
        <span className="absolute -top-2 -right-2 bg-black text-white text-[10px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center">
          {STATIC_ITEMS.reduce((s, i) => s + i.quantity, 0)}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-black/50 z-40"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-80 sm:w-96 bg-white z-50 shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <h2 className="text-xl font-black text-red-700 uppercase tracking-wide">
                  Carrito
                </h2>
                <button
                  onClick={() => setOpen(false)}
                  className="text-gray-400 hover:text-black transition-colors font-black text-2xl leading-none"
                  aria-label="Cerrar carrito"
                >
                  X
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {STATIC_ITEMS.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between border-b border-gray-100 pb-4"
                  >
                    <div>
                      <p className="font-black text-black">{item.name}</p>
                      <p className="text-sm text-gray-500 font-semibold">
                        ${item.price} x {item.quantity}
                      </p>
                    </div>
                    <p className="font-black text-red-700">
                      ${item.price * item.quantity}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-200 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-black text-black uppercase">Total</span>
                  <span className="font-black text-2xl text-red-700">
                    ${total}
                  </span>
                </div>
                <button className="w-full bg-red-700 text-white font-black uppercase py-4 hover:bg-black transition-colors tracking-wide">
                  Pagar Ahora
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
