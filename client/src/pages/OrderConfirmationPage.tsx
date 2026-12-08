import { Link, useLocation } from "react-router";
import ProductImage from "../components/ui/ProductImage";

type Order = {
  orderId: string;
  items: {
    productId: number;
    name: string;
    price: number;
    quantity: number;
  }[];
  delivery: {
    fullName: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
  };
  subtotal: number;
  deliveryFee: number;
  total: number;
};

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function OrderConfirmationPage() {
  const location = useLocation();
  const state = location.state as { order?: Order } | null;
  const order = state?.order;

  if (!order) {
    return (
      <main className="mx-auto max-w-xl px-5 py-12 text-center">
        <h1 className="text-2xl font-semibold">No order to display</h1>
        <Link to="/shop" className="mt-4 inline-block text-[#465640] underline">
          Back to shop
        </Link>
      </main>
    );
  }

  const { delivery } = order;

  return (
    <main className="mx-auto max-w-4xl px-5 py-10 sm:py-14">
      <header className="text-center">
        <div className="mx-auto grid size-12 place-items-center rounded-full bg-[#465640] text-xl text-white">
          ✓
        </div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">
          Order placed successfully
        </h1>
        <p className="mt-2 text-sm text-[#62685F]">
          Order reference{" "}
          <span className="break-all font-medium">{order.orderId}</span>
        </p>
      </header>

      <div className="mt-8 grid gap-6 rounded-xl border border-[#E4E6DF] bg-white p-5 md:grid-cols-[1.2fr_1fr] sm:p-6">
        <section>
          <h2 className="font-semibold">Order items</h2>
          <ul className="mt-4 space-y-3 text-sm">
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

          <dl className="mt-4 space-y-2 border-t border-[#E4E6DF] pt-4 text-sm">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{money.format(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Delivery</dt>
              <dd>
                {order.deliveryFee === 0
                  ? "Free"
                  : money.format(order.deliveryFee)}
              </dd>
            </div>
            <div className="flex justify-between font-semibold text-[#465640]">
              <dt>Total</dt>
              <dd>{money.format(order.total)}</dd>
            </div>
          </dl>
        </section>

        <section className="border-t border-[#E4E6DF] pt-5 md:border-l md:border-t-0 md:pl-6 md:pt-0">
          <h2 className="font-semibold">Delivery address</h2>
          <div className="mt-3 space-y-1 text-sm text-[#62685F]">
            <p className="font-medium text-[#242824]">{delivery.fullName}</p>
            <p>{delivery.address}</p>
            <p>
              {delivery.city}, {delivery.state} {delivery.postalCode}
            </p>
          </div>
          <p className="mt-4 text-sm">
            Payment: <strong>Cash on delivery</strong>
          </p>
        </section>
      </div>

      <div className="mt-6 text-center">
        <Link
          to="/shop"
          className="inline-block rounded-md bg-[#465640] px-5 py-2.5 font-medium text-white hover:bg-[#364530]"
        >
          Continue shopping
        </Link>
      </div>
    </main>
  );
}
