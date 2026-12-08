import { useState, useEffect } from "react";
import { Link } from "react-router";
import { addItem } from "../cart/cartSlice";
import ProductImage from "../../components/ui/ProductImage";
import { useAppDispatch, useAppSelector } from "../../store";
import LoadingIndicator from "../../components/ui/LoadingIndicator";

type Product = {
  productId: number;
  name: string;
  category: string;
  price: number;
  description: string;
  material: string;
  dimensions: string;
  stock: number;
};

type ProductState =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "error" }
  | { status: "success"; product: Product };

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function ProductDetails({ productId }: { productId: string }) {
  const [state, setState] = useState<ProductState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  const dispatch = useAppDispatch();
  const [quantity, setQuantity] = useState(1);

  const quantityInCart = useAppSelector(
    (root) =>
      root.cart.items.find((item) => item.productId === Number(productId))
        ?.quantity ?? 0,
  );

  const remainingStock =
    state.status === "success"
      ? Math.max(0, state.product.stock - quantityInCart)
      : 0;

  const selectedQuantity = Math.min(quantity, remainingStock);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProduct() {
      try {
        const response = await fetch(`/api/products/${productId}`, {
          signal: controller.signal,
        });

        if (response.status === 400 || response.status === 404) {
          if (!controller.signal.aborted) setState({ status: "not-found" });
          return;
        }

        if (!response.ok) throw new Error("Could not load product");

        const product: Product = await response.json();
        if (!controller.signal.aborted) {
          setState({ status: "success", product });
        }
      } catch {
        if (!controller.signal.aborted) setState({ status: "error" });
      }
    }

    void loadProduct();
    return () => controller.abort();
  }, [productId, attempt]);

  return (
    <main className="mx-auto max-w-6xl px-5 py-8 sm:py-12">
      <Link to="/" className="text-sm text-[#465640] hover:underline">
        Home
      </Link>

      {state.status === "loading" && (
        <div className="pointer-events-none fixed inset-0 grid place-items-center">
          <LoadingIndicator className="mt-6" />
        </div>
      )}

      {state.status === "not-found" && (
        <h1 className="mt-6 text-2xl font-semibold">Product not found</h1>
      )}

      {state.status === "error" && (
        <div className="mt-6 rounded-xl border border-[#E4E6DF] bg-white p-5">
          <p>Could not load this product.</p>
          <button
            type="button"
            className="mt-3 rounded-lg bg-[#465640] px-4 py-2 text-white hover:bg-[#364530]"
            onClick={() => {
              setState({ status: "loading" });
              setAttempt((current) => current + 1);
            }}
          >
            Try again
          </button>
        </div>
      )}

      {state.status === "success" && (
        <div className="mt-6 grid items-start gap-7 md:grid-cols-2 md:gap-10">
          <ProductImage
            productPath={`/products/${state.product.productId}`}
            alt={state.product.name}
            soldOut={state.product.stock === 0}
            className="aspect-square w-full rounded-xl"
          />

          <section>
            <Link
              to={`/shop/${state.product.category}`}
              className="text-sm text-[#465640] hover:underline"
            >
              Back to category
            </Link>

            <h1 className="mt-3 text-3xl font-semibold tracking-tight">
              {state.product.name}
            </h1>
            <p className="mt-2 text-xl font-semibold text-[#465640]">
              {money.format(state.product.price)}
            </p>
            <p className="mt-4 leading-relaxed text-[#62685F]">
              {state.product.description}
            </p>
            <p className="mt-4 text-sm font-medium">
              {state.product.stock === 0
                ? "Sold out"
                : `${state.product.stock} in stock`}
            </p>
            <div className="mt-5 space-y-3">
              {remainingStock > 0 && (
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">Quantity</span>

                  <div className="inline-flex items-center rounded-md border border-[#D5DCCF] bg-white">
                    <button
                      type="button"
                      disabled={selectedQuantity <= 1}
                      onClick={() => setQuantity(selectedQuantity - 1)}
                      className="px-3 py-2 disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="min-w-8 text-center">
                      {selectedQuantity}
                    </span>
                    <button
                      type="button"
                      disabled={selectedQuantity >= remainingStock}
                      onClick={() => setQuantity(selectedQuantity + 1)}
                      className="px-3 py-2 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                disabled={remainingStock === 0}
                onClick={() => {
                  dispatch(
                    addItem({
                      product: state.product,
                      quantity: selectedQuantity,
                    }),
                  );
                  setQuantity(1);
                }}
                className="w-full rounded-md bg-[#465640] px-4 py-2.5 font-medium text-white hover:bg-[#364530] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {state.product.stock === 0
                  ? "Sold out"
                  : remainingStock === 0
                    ? "Maximum quantity in cart"
                    : "Add to cart"}
              </button>

              {quantityInCart > 0 && (
                <p className="text-sm text-[#62685F]">
                  {quantityInCart} in your cart
                </p>
              )}
            </div>

            <div className="mt-6 rounded-lg border border-[#E4E6DF] p-4">
              <h2 className="font-semibold">Product details</h2>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#62685F]">Material</dt>
                  <dd className="text-right">{state.product.material}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#62685F]">Size or capacity</dt>
                  <dd className="text-right">{state.product.dimensions}</dd>
                </div>
              </dl>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
