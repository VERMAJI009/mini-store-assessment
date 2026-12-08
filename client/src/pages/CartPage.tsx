import { Link } from "react-router";
import { removeItem, setQuantity } from "../features/cart/cartSlice";
import { useAppDispatch, useAppSelector } from "../store";
import ProductImage from "../components/ui/ProductImage";
import { Trash2 } from "lucide-react";

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const quantityButton =
  "px-3 py-2 hover:bg-[#E9EDE3] disabled:cursor-not-allowed disabled:opacity-40";

export default function CartPage() {
  const items = useAppSelector((state) => state.cart.items);
  const dispatch = useAppDispatch();

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  return (
    <main className="mx-auto max-w-6xl px-5 py-8 sm:py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Your cart</h1>

      {items.length === 0 ? (
        <div className="mt-6 rounded-xl border border-[#E4E6DF] bg-white p-6">
          <p>Your cart is empty.</p>
          <Link
            to="/shop"
            className="mt-4 inline-flex items-center rounded-lg bg-[#465640] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#364530]"
          >
            Continue shopping
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_320px]">
          <ul className="divide-y divide-[#E4E6DF] rounded-xl border border-[#E4E6DF] bg-white">
            {items.map((item) => (
              <li
                key={item.productId}
                className="flex flex-wrap items-center gap-4 p-4 sm:p-5"
              >
                <ProductImage
                  productPath={`/products/${item.productId}`}
                  alt=""
                  className="size-16 shrink-0 rounded-md"
                />

                <div className="min-w-32 flex-1">
                  <Link
                    to={`/products/${item.productId}`}
                    className="font-medium hover:underline"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 text-sm text-[#62685F]">
                    {money.format(item.price)} each
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center overflow-hidden rounded-md border border-[#D5DCCF]">
                    <button
                      type="button"
                      className={quantityButton}
                      disabled={item.quantity <= 1}
                      onClick={() =>
                        dispatch(
                          setQuantity({
                            productId: item.productId,
                            quantity: item.quantity - 1,
                          }),
                        )
                      }
                    >
                      −
                    </button>
                    <span className="min-w-8 text-center">{item.quantity}</span>
                    <button
                      type="button"
                      className={quantityButton}
                      disabled={item.quantity >= item.stock}
                      onClick={() =>
                        dispatch(
                          setQuantity({
                            productId: item.productId,
                            quantity: item.quantity + 1,
                          }),
                        )
                      }
                    >
                      +
                    </button>
                  </div>

                  <p className="font-semibold text-[#465640]">
                    {money.format(item.price * item.quantity)}
                  </p>
                </div>

                <button
                  type="button"
                  title={`Remove ${item.name}`}
                  className="grid size-10 shrink-0 place-items-center rounded-md text-[#62685F] transition-colors hover:bg-[#E9EDE3] hover:text-[#465640]"
                  onClick={() => dispatch(removeItem(item.productId))}
                >
                  <Trash2 size={23} strokeWidth={2} />
                </button>
              </li>
            ))}
          </ul>

          <aside className="rounded-xl border border-[#E4E6DF] bg-white p-5">
            <h2 className="text-lg font-semibold">Order summary</h2>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd>{money.format(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Delivery</dt>
                <dd>Free</dd>
              </div>
              <div className="flex justify-between border-t border-[#E4E6DF] pt-3 font-semibold">
                <dt>Total</dt>
                <dd>{money.format(subtotal)}</dd>
              </div>
            </dl>

            <Link
              to="/checkout"
              className="mt-5 block rounded-md bg-[#465640] px-4 py-2.5 text-center font-medium text-white hover:bg-[#364530]"
            >
              Proceed to checkout
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
