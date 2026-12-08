import { useEffect, useState, type SubmitEvent } from "react";
import { Link, useNavigate, Navigate } from "react-router";
import { useAuth } from "../features/auth/authContext";
import { clearCart } from "../features/cart/cartSlice";
import ProductImage from "../components/ui/ProductImage";
import { useAppDispatch, useAppSelector } from "../store";
import LoadingIndicator from "../components/ui/LoadingIndicator";

const deliveryFields = [
  { name: "fullName", label: "Full name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  {
    name: "phone",
    label: "Phone number (10 digits)",
    type: "tel",
    autoComplete: "tel-national",
  },
  {
    name: "address",
    label: "Street address",
    type: "text",
    autoComplete: "street-address",
  },
  { name: "city", label: "City", type: "text", autoComplete: "address-level2" },
  {
    name: "state",
    label: "State",
    type: "text",
    autoComplete: "address-level1",
  },
  {
    name: "postalCode",
    label: "PIN code (6 digits)",
    type: "text",
    autoComplete: "postal-code",
  },
] as const;

type DeliveryField = (typeof deliveryFields)[number]["name"];
type DeliveryDetails = Record<DeliveryField, string>;

type OrderError = {
  message?: string;
  errors?: { field: string; message: string }[];
};

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function CheckoutPage() {
  const items = useAppSelector((state) => state.cart.items);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const { auth, retryProfile } = useAuth();

  const userId = auth.status === "signed-in" ? auth.user.id : undefined;

  const [editedFields, setEditedFields] = useState<Partial<DeliveryDetails>>(
    {},
  );

  const [savedDelivery, setSavedDelivery] = useState<{
    userId: string;
    details: DeliveryDetails;
  } | null>(null);

  const savedFields =
    savedDelivery?.userId === userId ? savedDelivery?.details : undefined;

  useEffect(() => {
    if (!userId) return;

    const accountId = userId;
    const controller = new AbortController();

    async function loadDelivery() {
      try {
        const response = await fetch("/api/orders/latest-delivery", {
          signal: controller.signal,
        });

        if (!response.ok) return;

        const data: { delivery: DeliveryDetails | null } =
          await response.json();

        if (controller.signal.aborted) return;

        setSavedDelivery(
          data.delivery ? { userId: accountId, details: data.delivery } : null,
        );
      } catch {
        // The shopper can enter delivery details manually.
      }
    }

    void loadDelivery();
    return () => controller.abort();
  }, [userId]);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!userId || isSubmitting || items.length === 0) return;

    const form = new FormData(event.currentTarget);
    const delivery = Object.fromEntries(
      deliveryFields.map(({ name }) => [
        name,
        String(form.get(name) ?? "").trim(),
      ]),
    );

    setError("");
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          delivery,
          items: items.map(({ productId, quantity }) => ({
            productId,
            quantity,
          })),
        }),
      });

      if (response.status === 401) {
        navigate("/sign-in?next=checkout", { replace: true });
        return;
      }

      if (!response.ok) {
        const problem: OrderError | null = await response
          .json()
          .catch(() => null);

        setError(
          problem?.message ?? "Could not place your order. Please try again.",
        );
        setFieldErrors(
          Object.fromEntries(
            (problem?.errors ?? []).map(({ field, message }) => [
              field,
              message,
            ]),
          ),
        );
        return;
      }

      const order = await response.json();
      dispatch(clearCart());
      navigate("/order-confirmation", { state: { order }, replace: true });
    } catch {
      setError("Could not connect to the store. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (auth.status === "signed-out") {
    return <Navigate to="/sign-in?next=checkout" replace />;
  }

  if (auth.status === "loading") {
    return (
      <main className="mx-auto w-full max-w-6xl px-5 py-8">
        <LoadingIndicator />
      </main>
    );
  }

  if (auth.status === "error") {
    return (
      <main className="mx-auto w-full max-w-md px-5 py-12">
        <p>{auth.message}</p>
        <button
          onClick={retryProfile}
          className="mt-3 rounded-lg bg-[#465640] px-4 py-2 text-sm font-medium text-white hover:bg-[#364530]"
        >
          Try again
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-8 sm:py-12">
      <Link to="/cart" className="text-sm text-[#465640] hover:underline">
        Back to cart
      </Link>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">Checkout</h1>

      {items.length === 0 ? (
        <div className="mt-6 rounded-xl border border-[#E4E6DF] bg-white p-5">
          <p>Your cart is empty.</p>
          <Link
            to="/shop"
            className="mt-3 inline-block text-[#465640] underline"
          >
            Continue shopping
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_320px]"
        >
          <section className="rounded-xl border border-[#E4E6DF] bg-white p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Delivery details</h2>
            <p className="mt-1 text-sm text-[#62685F]">
              Delivery within India.
            </p>

            <fieldset
              disabled={isSubmitting}
              className="mt-5 grid gap-4 sm:grid-cols-2"
            >
              {deliveryFields.map(({ name, label, type, autoComplete }) => {
                const fieldError = fieldErrors[`delivery.${name}`];

                return (
                  <label
                    key={name}
                    className={`block text-sm font-medium ${name === "address" ? "sm:col-span-2" : ""}`}
                  >
                    {label}
                    <input
                      name={name}
                      type={type}
                      autoComplete={autoComplete}
                      inputMode={name === "postalCode" ? "numeric" : undefined}
                      required
                      value={editedFields[name] ?? savedFields?.[name] ?? ""}
                      onChange={(event) => {
                        const value = event.target.value;
                        setEditedFields((fields) => ({
                          ...fields,
                          [name]: value,
                        }));
                      }}
                      className={`mt-1 block w-full rounded-md border px-3 py-2 focus:outline-2 focus:outline-[#465640] ${
                        fieldError ? "border-[#9B3D34]" : "border-[#D5DCCF]"
                      }`}
                    />
                    {fieldError && (
                      <span className="mt-1 block text-[#9B3D34]">
                        {fieldError}
                      </span>
                    )}
                  </label>
                );
              })}
            </fieldset>

            <p className="mt-5 border-t border-[#E4E6DF] pt-4 text-sm">
              Payment method: <strong>Cash on delivery</strong>
            </p>
          </section>

          <aside className="rounded-xl border border-[#E4E6DF] bg-white p-5">
            <h2 className="text-lg font-semibold">Order summary</h2>

            <ul className="mt-4 space-y-3 text-sm">
              {items.map((item) => (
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

            <dl className="mt-4 space-y-2 border-t border-[#E4E6DF] pt-4 text-sm">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd>{money.format(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Delivery</dt>
                <dd>Free</dd>
              </div>
              <div className="flex justify-between font-semibold">
                <dt>Total</dt>
                <dd>{money.format(subtotal)}</dd>
              </div>
            </dl>

            {error && <p className="mt-4 text-sm text-[#9B3D34]">{error}</p>}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-5 w-full rounded-md bg-[#465640] px-4 py-2.5 font-medium text-white hover:bg-[#364530] disabled:opacity-60"
            >
              {isSubmitting ? "Placing order…" : "Place order"}
            </button>
          </aside>
        </form>
      )}
    </main>
  );
}
