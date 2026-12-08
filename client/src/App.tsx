import { BrowserRouter, Route, Routes } from "react-router";
import Navbar from "./components/layout/Navbar";
import HomePage from "./pages/HomePage";
import ShopPage from "./pages/ShopPage";
import ProductPage from "./pages/ProductPage";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import AccountPage from "./pages/AccountPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrderConfirmationPage from "./pages/OrderConfirmationPage";
import OrdersPage from "./pages/OrdersPage";
import TransitionProvider from "./components/transitions/transitionProvider";
import { AuthProvider } from "./features/auth/authProvider";
import { Provider } from "react-redux";
import { store } from "./store";
import Footer from "./components/layout/Footer";

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AuthProvider>
          <TransitionProvider>
            <div className="flex min-h-dvh flex-col">
              <Navbar />
              <Routes>
                <Route path="/" element={<HomePage />} />

                <Route path="/shop">
                  <Route index element={<ShopPage />} />
                  <Route path=":category" element={<ShopPage />} />
                </Route>

                <Route path="/products/:productId" element={<ProductPage />} />

                <Route path="/sign-in" element={<SignInPage />} />

                <Route path="/sign-up" element={<SignUpPage />} />

                <Route path="/account">
                  <Route index element={<AccountPage />} />
                  <Route path="/account/orders" element={<OrdersPage />} />
                </Route>

                <Route path="/cart" element={<CartPage />} />

                <Route path="/checkout" element={<CheckoutPage />} />

                <Route
                  path="/order-confirmation"
                  element={<OrderConfirmationPage />}
                />
              </Routes>
              <Footer />
            </div>
          </TransitionProvider>
        </AuthProvider>
      </BrowserRouter>
    </Provider>
  );
}
