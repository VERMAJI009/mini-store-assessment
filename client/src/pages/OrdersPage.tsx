import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router";
import { useAuth } from "../features/auth/authContext";
import ProductImage from "../components/ui/ProductImage";
import LoadingIndicator from "../components/ui/LoadingIndicator";

type OrderSummary = {
  orderId: string;
  placedAt: string;
  items: {
    productId: number;
    name: string;
    price: number;
    quantity: number;
  }[];
  total: number;
};

type OrdersState =
  | { status: "loading" }
  | { status: "signed-out" }
  | { status: "error" }
  | { status: "ready"; orders: OrderSummary[] };

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" });

export default function OrdersPage() {
  const { auth, retryProfile } = useAuth();

  if (auth.status === "signed-out") {
    return <Navigate to="/sign-in" replace />;
  }

  return (
    <main className="mx-auto max-w-4xl px-5 py-8 sm:py-12">
      <Link to="/account" className="text-sm text-[#465640] hover:underline">
        Back to account
      </Link>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">My orders</h1>

      {auth.status === "loading" && <LoadingIndicator className="mt-5" />}

      {auth.status === "error" && (
        <div className="mt-5">
          <p>{auth.message}</p>
          <button
            type="button"
            onClick={retryProfile}
            className="mt-2 text-[#465640] underline"
          >
            Try again
          </button>
        </div>
      )}

      {auth.status === "signed-in" && <OrderHistory key={auth.user.id} />}
    </main>
  );
}

function OrderHistory() {
  const [state, setState] = useState<OrdersState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadOrders() {
      try {
        const response = await fetch("/api/orders", {
          signal: controller.signal,
        });

        if (response.status === 401) {
          if (!controller.signal.aborted) setState({ status: "signed-out" });
          return;
        }

        if (!response.ok) throw new Error("Could not load orders");

        const orders: OrderSummary[] = await response.json();
        if (!controller.signal.aborted) setState({ status: "ready", orders });
      } catch {
        if (!controller.signal.aborted) setState({ status: "error" });
      }
    }

    void loadOrders();
    return () => controller.abort();
  }, [attempt]);

  if (state.status === "signed-out") return <Navigate to="/sign-in" replace />;
  if (state.status === "loading") {
    return <LoadingIndicator className="mt-5" />;
  }

  if (state.status === "error") {
    return (
      <div className="mt-5">
        <p>Could not load your orders.</p>
        <button
          type="button"
          onClick={() => {
            setState({ status: "loading" });
            setAttempt((current) => current + 1);
          }}
          className="mt-2 text-[#465640] underline"
        >
          Try again
        </button>
      </div>
    );
  }

  if (state.orders.length === 0) {
    return (
      <div className="mt-6 rounded-xl border border-[#E4E6DF] bg-white p-5">
        <p>You haven’t placed any orders with this account yet.</p>
        <Link to="/shop" className="mt-3 inline-block text-[#465640] underline">
          Browse the shop
        </Link>
      </div>
    );
  }

  return (
    <ul className="mt-6 space-y-4">
      {state.orders.map((order) => (
        <li
          key={order.orderId}
          className="rounded-xl border border-[#E4E6DF] bg-white p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h2 className="font-semibold">
                {date.format(new Date(order.placedAt))}
              </h2>
              <p className="mt-1 break-all text-xs text-[#62685F]">
                Order reference {order.orderId}
              </p>
            </div>
            <p className="font-semibold text-[#465640]">
              Total {money.format(order.total)}
            </p>
          </div>

          <ul className="mt-4 space-y-2 border-t border-[#E4E6DF] pt-4 text-sm">
            {order.items.map((item) => (
              <li key={item.productId} className="flex justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <ProductImage
                    productPath={`/products/${item.productId}`}
                    alt=""
                    className="size-10 shrink-0 rounded-md"
                  />
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                </div>
                <span className="shrink-0">
                  {money.format(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
