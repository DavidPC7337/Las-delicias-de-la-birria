export type ToppingSelection = { idTopping: number; nombre: string; precioExtra: number };

export type CartItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
  isCombo?: boolean;
  isPromo?: boolean;
  tipoDescuento?: string;
  valorDescuento?: string;
  detalles?: {
    nombreProducto: string;
    cantidad: number;
    idProducto?: number | null;
    idCombo?: number | null;
    precioProducto?: number;
    toppings?: ToppingSelection[];
  }[];
  selectedToppings: ToppingSelection[];
};

const CART_KEY = "las-delicias-cart";

const dispatchCartEvent = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("cart-updated", { detail: getCart() }));
  }
};

export const getCart = (): CartItem[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveCart = (items: CartItem[]) => {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  dispatchCartEvent();
};

export const addToCart = (item: Omit<CartItem, "quantity">, quantity: number = 1) => {
  const cart = getCart();
  const existingIdx = cart.findIndex(
    (c) =>
      c.id === item.id &&
      c.isCombo === item.isCombo &&
      c.isPromo === item.isPromo &&
      JSON.stringify(c.selectedToppings.map((t) => t.idTopping).sort()) ===
        JSON.stringify(item.selectedToppings.map((t) => t.idTopping).sort()),
  );

  if (existingIdx >= 0) {
    cart[existingIdx].quantity += quantity;
    cart[existingIdx].price = item.price;
  } else {
    cart.push({ ...item, quantity });
  }

  saveCart(cart);
};
