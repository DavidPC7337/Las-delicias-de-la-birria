import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { addToCart } from "../../lib/cart";

type OrderDetailTopping = {
  idDetalle: number;
  idTopping: number;
  nombreTopping: string;
  precioExtra: string;
  cantidad: number;
  subtotal: string;
};

type OrderDetail = {
  idDetalle: number;
  idProducto: number | null;
  nombreProducto: string | null;
  idCombo: number | null;
  nombreCombo: string | null;
  idTopping: number | null;
  nombreTopping: string | null;
  cantidad: number;
  precioUnitario: string;
  subtotal: string;
  toppings: OrderDetailTopping[];
};

type Order = {
  id: number;
  total: string;
  createDate: string;
  detalles: OrderDetail[];
};

/**
 * Agrega todos los artículos de un pedido anterior al carrito real del
 * proyecto (src/lib/cart.ts), usando la misma forma de datos que ya usan
 * MenuView.tsx y CombosView.tsx al llamar addToCart().
 *
 * Nota: si una línea es un combo, el pedido guardado solo trae el nombre y
 * precio del combo como una unidad (no el detalle interno de qué productos
 * lo componen), así que el combo se re-agrega como una sola línea con sus
 * toppings de nivel pedido, sin el desglose interno de "detalles".
 */
function reorder(order: Order) {
  for (const det of order.detalles) {
    const toppings = det.toppings.map((t) => ({
      idTopping: t.idTopping,
      nombre: t.nombreTopping,
      precioExtra: parseFloat(t.precioExtra) || 0,
    }));

    if (det.idProducto !== null) {
      addToCart(
        {
          id: det.idProducto,
          name: det.nombreProducto ?? "Producto",
          price: parseFloat(det.precioUnitario) || 0,
          image: "", // el pedido guardado no incluye la imagen del producto
          selectedToppings: toppings,
        },
        det.cantidad,
      );
    } else if (det.idCombo !== null) {
      addToCart(
        {
          id: det.idCombo,
          name: det.nombreCombo ?? "Combo",
          price: parseFloat(det.precioUnitario) || 0,
          image: "",
          isCombo: true,
          selectedToppings: toppings,
        },
        det.cantidad,
      );
    }
    // Las líneas que son solo un topping suelto (idProducto e idCombo ambos
    // null) se omiten: no tiene sentido re-agregarlas solas al carrito.
  }
}

type Props = {
  /** Se llama justo después de agregar los artículos al carrito (ej. para abrir el carrito o redirigir). */
  onReordered?: () => void;
};

export default function UltimoPedido({ onReordered }: Props) {
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const fetchLastOrder = async () => {
      try {
        const res = await fetch("/api/orders", { credentials: "include" });
        const json = await res.json();
        if (json.success && json.data.length > 0) {
          const sorted = [...json.data].sort(
            (a: Order, b: Order) =>
              new Date(b.createDate).getTime() - new Date(a.createDate).getTime(),
          );
          setLastOrder(sorted[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchLastOrder();
  }, []);

  const handleReorder = () => {
    if (!lastOrder) return;
    reorder(lastOrder);
    setAdded(true);
    onReordered?.();
    // Mismo evento "cart-open" que usan MenuView.tsx / CombosView.tsx al agregar
    window.dispatchEvent(new CustomEvent("cart-open"));
    setTimeout(() => setAdded(false), 2500);
  };

  if (loading || !lastOrder) return null;

  const previewItems = lastOrder.detalles.slice(0, 3);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-5"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-brand-red/10 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-brand-red" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
          </div>
          <h3 className="text-sm font-black text-black uppercase tracking-tight">
            Vuelve a pedir
          </h3>
        </div>
        <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
          Pedido #{lastOrder.id}
        </span>
      </div>

      <div className="space-y-1 mb-4">
        {previewItems.map((det) => (
          <p key={det.idDetalle} className="text-xs text-gray-600 font-semibold flex items-center gap-1.5">
            <span className="w-1 h-1 rounded-full bg-gray-300 flex-shrink-0" />
            <span className="truncate">
              {det.cantidad}x {det.nombreProducto ?? det.nombreCombo}
            </span>
          </p>
        ))}
        {lastOrder.detalles.length > 3 && (
          <p className="text-xs text-gray-500 font-semibold ml-3">
            +{lastOrder.detalles.length - 3} más
          </p>
        )}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-gray-100 mb-4">
        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total</span>
        <span className="text-base font-black text-black">
          ${parseFloat(lastOrder.total).toFixed(2)}
        </span>
      </div>

      <button
        onClick={handleReorder}
        disabled={added}
        className="w-full py-3 rounded-xl bg-brand-red text-white text-sm font-black uppercase tracking-wider hover:bg-brand-red/90 transition-colors disabled:opacity-70"
      >
        <AnimatePresence mode="wait">
          {added ? (
            <motion.span
              key="added"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="inline-flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
              Agregado al carrito
            </motion.span>
          ) : (
            <motion.span key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              Pedir de nuevo
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    </motion.div>
  );
}
