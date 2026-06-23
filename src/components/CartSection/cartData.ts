export interface CartItem {
  id: number
  name: string
  price: number
  quantity: number
  image: string
}

export const cartItems: CartItem[] = [
  { id: 1, name: "BIRRIA DE RES", price: 189, quantity: 1, image: "/10-PlatoBirria.jpg" },
  { id: 2, name: "QUESABIRRIA", price: 149, quantity: 2, image: "/2-QuesaBirria.jpg" },
  { id: 3, name: "BIRRIA RAMEN", price: 159, quantity: 1, image: "/9-RammenGrande.jpg" },
]

export const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)
export const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
