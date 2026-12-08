import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import cartReducer from "./features/cart/cartSlice";
import { loadCart, saveCart } from "./features/cart/cartStorage";

const savedCart = loadCart();

export const store = configureStore({
  reducer: {
    cart: cartReducer,
  },
  preloadedState: savedCart ? { cart: savedCart } : undefined,
});

let previousCart = store.getState().cart;

store.subscribe(() => {
  const cart = store.getState().cart;
  if (cart === previousCart) return;

  previousCart = cart;
  saveCart(cart);
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
