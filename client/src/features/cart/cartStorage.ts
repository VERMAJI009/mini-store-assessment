import type cartReducer from "./cartSlice";

type CartState = ReturnType<typeof cartReducer>;
type CartItem = CartState["items"][number];

const storageKey = "pebble-and-paper:cart:v1";

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) return false;

  const { productId, name, price, stock, quantity } =
    value as Partial<CartItem>;
  return (
    typeof productId === "number" &&
    Number.isSafeInteger(productId) &&
    productId > 0 &&
    typeof name === "string" &&
    name.trim().length > 0 &&
    typeof price === "number" &&
    Number.isFinite(price) &&
    price >= 0 &&
    typeof stock === "number" &&
    Number.isSafeInteger(stock) &&
    typeof quantity === "number" &&
    Number.isSafeInteger(quantity) &&
    quantity > 0 &&
    quantity <= stock
  );
}

export function loadCart(): CartState | undefined {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved === null) return undefined;

    const items: unknown = JSON.parse(saved);
    return Array.isArray(items)
      ? { items: items.filter(isCartItem) }
      : undefined;
  } catch {
    return undefined;
  }
}

export function saveCart(cart: CartState) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(cart.items));
  } catch {
    //
  }
}
