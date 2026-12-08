import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type cartProduct = {
  productId: number;
  name: string;
  price: number;
  stock: number;
};

type cartItem = cartProduct & {
  quantity: number;
};

type cartState = {
  items: cartItem[];
};

const initialState: cartState = {
  items: [],
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addItem(
      state,
      action: PayloadAction<{ product: cartProduct; quantity: number }>,
    ) {
      const { product, quantity } = action.payload;

      if (product.stock <= 0 || !Number.isInteger(quantity) || quantity < 1) {
        return;
      }

      const existing = state.items.find(
        (item) => item.productId === product.productId,
      );
      const nextQuantity = (existing?.quantity ?? 0) + quantity;

      if (nextQuantity > product.stock) return;

      if (existing) {
        existing.quantity = nextQuantity;
        existing.stock = product.stock;
      } else {
        state.items.push({ ...product, quantity });
      }
    },
    setQuantity(
      state,
      action: PayloadAction<{ productId: number; quantity: number }>,
    ) {
      const { productId, quantity } = action.payload;
      const item = state.items.find((entry) => entry.productId === productId);

      if (
        !item ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > item.stock
      ) {
        return;
      }

      item.quantity = quantity;
    },

    removeItem(state, action: PayloadAction<number>) {
      state.items = state.items.filter(
        (item) => item.productId !== action.payload,
      );
    },

    clearCart(state) {
      state.items = [];
    },
  },
});

export const { addItem, setQuantity, removeItem, clearCart } =
  cartSlice.actions;
export default cartSlice.reducer;
