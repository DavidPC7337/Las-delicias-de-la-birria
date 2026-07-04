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
  detalles?: { nombreProducto: string; cantidad: number; idProducto?: number | null; idCombo?: number | null }[];
  selectedToppings: { idTopping: number; nombre: string; precioExtra: number }[];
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

export const getCartCount = (): number => {
  return getCart().reduce((sum, item) => sum + item.quantity, 0);
};

export const getCartTotal = (): number => {
  return getCart().reduce((sum, item) => {
    const toppingTotal = item.selectedToppings?.reduce((t, tp) => t + (tp.precioExtra || 0), 0) || 0;
    return sum + ((Number(item.price) || 0) + toppingTotal) * item.quantity;
  }, 0);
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

export const removeFromCart = (index: number) => {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
};

export const updateCartItemQuantity = (index: number, quantity: number) => {
  const cart = getCart();
  if (quantity <= 0) {
    cart.splice(index, 1);
  } else {
    cart[index].quantity = quantity;
  }
  saveCart(cart);
};

export const clearCart = () => {
  localStorage.removeItem(CART_KEY);
  dispatchCartEvent();
};
