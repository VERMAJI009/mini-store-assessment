import { useEffect, useRef, useState, type ReactNode } from "react";
import { AuthContext } from "./authContext";
import { fetchProfile, loginUser, logoutUser } from "./authApi";
import type { AuthState } from "./authType";
import { useAppDispatch } from "../../store";
import { clearCart } from "../cart/cartSlice";

export function AuthProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const [auth, setAuth] = useState<AuthState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const profileRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    profileRequest.current = controller;

    async function loadProfile() {
      try {
        const user = await fetchProfile(controller.signal);

        if (controller.signal.aborted) return;

        if (user) {
          setAuth({ status: "signed-in", user });
        } else {
          setAuth({ status: "signed-out" });
        }
      } catch {
        if (!controller.signal.aborted) {
          setAuth({
            status: "error",
            message: "Could not check your account. Please try again.",
          });
        }
      }
    }

    void loadProfile();

    return () => controller.abort();
  }, [attempt]);

  async function signIn(email: string, password: string) {
    const user = await loginUser(email, password);

    profileRequest.current?.abort();
    setAuth({ status: "signed-in", user });
  }

  async function signOut() {
    await logoutUser();
    dispatch(clearCart());

    profileRequest.current?.abort();
    setAuth({ status: "signed-out" });
  }

  function retryProfile() {
    setAuth({ status: "loading" });
    setAttempt((current) => current + 1);
  }

  return (
    <AuthContext.Provider value={{ auth, signIn, signOut, retryProfile }}>
      {children}
    </AuthContext.Provider>
  );
}
