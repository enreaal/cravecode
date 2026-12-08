type CartItem = { id: string; quantity: number };
const key = "cravecode-cart";

export function readCart(): CartItem[] {
  try {
    const cart = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(cart) ? cart.filter((item) =>
      item && typeof item.id === "string" && Number.isInteger(item.quantity) &&
      item.quantity > 0 && item.quantity <= 99
    ) : [];
  } catch {
    return [];
  }
}

export function saveCart(cart: CartItem[]) {
  localStorage.setItem(key, JSON.stringify(cart));
}
